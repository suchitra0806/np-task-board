import { useEffect, useRef, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { STATUSES, type Label, type Status, type Task } from "../types";
import { groupTasks } from "../lib/groupTasks";
import { Column } from "./Column";
import { TaskCard } from "./TaskCard";

interface BoardProps {
  tasks: Task[];
  labels: Label[];
  onOpen: (task: Task) => void;
  onAdd: (status: Status) => void;
  onMove: (id: string, status: Status, position: number) => void;
}

function findColumnOf(
  columns: Record<Status, Task[]>,
  id: string,
): Status | null {
  if ((STATUSES as { id: Status }[]).some((s) => s.id === id)) return id as Status;
  for (const status of STATUSES) {
    if (columns[status.id].some((t) => t.id === id)) return status.id;
  }
  return null;
}

export function Board({ tasks, labels, onOpen, onAdd, onMove }: BoardProps) {
  const [columns, setColumns] = useState<Record<Status, Task[]>>(() => groupTasks(tasks));
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const isDragging = useRef(false);

  useEffect(() => {
    if (isDragging.current) return;
    setColumns(groupTasks(tasks));
  }, [tasks]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 6 } }),
  );

  function onDragStart(event: DragStartEvent) {
    isDragging.current = true;
    const task = tasks.find((t) => t.id === event.active.id) ?? null;
    setActiveTask(task);
  }

  function onDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;
    const activeId = String(active.id);
    const overId = String(over.id);
    const activeCol = findColumnOf(columns, activeId);
    const overCol = findColumnOf(columns, overId);
    if (!activeCol || !overCol || activeCol === overCol) return;

    setColumns((prev) => {
      const activeItems = [...prev[activeCol]];
      const activeIndex = activeItems.findIndex((t) => t.id === activeId);
      if (activeIndex === -1) return prev;
      const [moved] = activeItems.splice(activeIndex, 1);

      const overItems = [...prev[overCol]];
      const overIndex = overItems.findIndex((t) => t.id === overId);
      const insertAt = overIndex >= 0 ? overIndex : overItems.length;
      overItems.splice(insertAt, 0, { ...moved, status: overCol });

      return { ...prev, [activeCol]: activeItems, [overCol]: overItems };
    });
  }

  function onDragEnd(event: DragEndEvent) {
    isDragging.current = false;
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);
    const activeCol = findColumnOf(columns, activeId);
    const overCol = findColumnOf(columns, overId) ?? activeCol;
    if (!activeCol || !overCol) return;

    const destItems = [...columns[overCol]];
    const activeIndex = destItems.findIndex((t) => t.id === activeId);
    if (activeIndex === -1) return;
    const overIndex = destItems.findIndex((t) => t.id === overId);

    let finalItems = destItems;
    if (overIndex >= 0 && overIndex !== activeIndex) {
      finalItems = arrayMove(destItems, activeIndex, overIndex);
      setColumns((prev) => ({ ...prev, [overCol]: finalItems }));
    }

    const idx = finalItems.findIndex((t) => t.id === activeId);
    const prevPos = idx > 0 ? finalItems[idx - 1].position : 0;
    const nextPos = idx < finalItems.length - 1 ? finalItems[idx + 1].position : prevPos + 2;
    const newPosition = idx <= 0 ? nextPos / 2 : (prevPos + nextPos) / 2;
    onMove(activeId, overCol, newPosition);
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
    >
      <div className="flex h-full gap-4 overflow-x-auto pb-4">
        {STATUSES.map((s) => (
          <Column
            key={s.id}
            status={s.id}
            title={s.title}
            tasks={columns[s.id]}
            labels={labels}
            onOpen={onOpen}
            onAdd={onAdd}
          />
        ))}
      </div>
      <DragOverlay>
        {activeTask && <TaskCard task={activeTask} labels={labels} onOpen={() => {}} dragging />}
      </DragOverlay>
    </DndContext>
  );
}
