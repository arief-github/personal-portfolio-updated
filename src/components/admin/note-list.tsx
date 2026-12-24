"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { reorderNotes } from "@/admin/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { animateOrder } from "./animate-order";
import { CsrfButton } from "./csrf";
import { move, MoveButtons } from "./move-buttons";
import { errorClass } from "./styles";
import { useSave } from "./use-save";

interface Item {
  path: string;
  title: string;
  subtitle: string;
  published: boolean;
}

export function NoteList({ collection, items }: { collection: string; items: Item[] }) {
  const list = useRef<HTMLOListElement>(null);
  const [order, setOrder] = useState(items);
  const { save, pending, problem } = useSave();
  const changed = order.some((item, index) => item !== items[index]);

  return (
    <div className="space-y-4">
      <ol ref={list} className="divide-y rounded-lg border">
        {order.map((item, index) => (
          <li
            key={item.path}
            className="flex items-center gap-1 bg-background p-2 pl-4 first:rounded-t-lg last:rounded-b-lg transition-colors hover:bg-accent/50"
          >
            <Link
              prefetch={false}
              href={`/admin/${collection}/edit?file=${encodeURIComponent(item.path)}`}
              className="group min-w-0 flex-1 py-1"
            >
              <span className="flex items-center gap-2 text-sm font-medium">
                <span className="truncate group-hover:underline">{item.title}</span>
                {!item.published && <Badge variant="secondary">Draf</Badge>}
              </span>
              <span className="block truncate text-xs text-muted-foreground">{item.subtitle}</span>
            </Link>
            <MoveButtons
              label={item.title}
              index={index}
              count={order.length}
              onMove={(step) => animateOrder(list.current, () => setOrder(move(order, index, step)))}
            />
          </li>
        ))}
      </ol>
      {problem && <p className={errorClass}>{problem.error}</p>}
      {changed && (
        <div className="flex gap-2 duration-200 animate-in fade-in slide-in-from-top-1 motion-reduce:animate-none">
          <CsrfButton
            pending={pending}
            onClick={(event) =>
              save(event.currentTarget, (proof) =>
                reorderNotes(
                  proof,
                  collection,
                  order.map(({ path }) => path)
                )
              )
            }
          >
            {pending ? "Menyimpan..." : "Simpan urutan"}
          </CsrfButton>
          <Button variant="ghost" disabled={pending} onClick={() => setOrder(items)}>
            Batal
          </Button>
        </div>
      )}
    </div>
  );
}
