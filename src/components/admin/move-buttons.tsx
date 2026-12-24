"use client";

import { ArrowDownIcon, ArrowUpIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

/** The list with the item at `index` moved by `step` places. */
export function move<T>(items: T[], index: number, step: number): T[] {
  const next = [...items];
  const [item] = next.splice(index, 1);
  next.splice(index + step, 0, item);
  return next;
}

interface Props {
  label: string;
  index: number;
  count: number;
  onMove: (step: number) => void;
}

export function MoveButtons({ label, index, count, onMove }: Props) {
  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Naikkan ${label}`}
        disabled={index === 0}
        onClick={() => onMove(-1)}
      >
        <ArrowUpIcon className="size-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Turunkan ${label}`}
        disabled={index === count - 1}
        onClick={() => onMove(1)}
      >
        <ArrowDownIcon className="size-4" />
      </Button>
    </>
  );
}
