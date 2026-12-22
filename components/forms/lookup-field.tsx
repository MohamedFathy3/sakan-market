"use client";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { controlClass } from "@/components/ui/input";
import { matchesSearch } from "@/lib/text";

export interface LookupChoice { key: string; label: string; hint?: string; values: Record<string, string> }

const MAX_RESULTS = 30;

// خانة بحث: اكتب جزء من الاسم واختار، والاختيار بيملا كذا حقل مرة واحدة
export function LookupField({ id, choices, summary, placeholder, empty, invalid, onChoose }: {
  id: string;
  choices: LookupChoice[];
  summary: string; // المختار دلوقتي
  placeholder?: string;
  empty?: string;
  invalid?: boolean;
  onChoose: (values: Record<string, string>) => void;
}) {
  const listId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  // اللي اسمه نفسه مطابق الأول، وبعده اللي جواه (مارينا، وبعدها مارينا 5)
  const found = choices
    .filter((choice) => matchesSearch(search, [choice.label, choice.hint]))
    .map((choice) => ({ choice, rank: matchesSearch(search, [choice.label]) ? 0 : 1 }))
    .sort((a, b) => a.rank - b.rank)
    .slice(0, MAX_RESULTS)
    .map(({ choice }) => choice);

  const choose = (choice: LookupChoice) => {
    onChoose(choice.values);
    setSearch("");
    setOpen(false);
  };

  const move = (step: 1 | -1) => {
    if (!found.length) return;
    const next = (active + step + found.length) % found.length;
    setActive(next);
    document.getElementById(`${listId}-${next}`)?.scrollIntoView({ block: "nearest" });
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (open) move(event.key === "ArrowDown" ? 1 : -1);
      else setOpen(true);
    } else if (event.key === "Enter") {
      event.preventDefault(); // ما يبعتش الفورم
      if (open && found[active]) choose(found[active]);
    } else if (event.key === "Escape") setOpen(false);
  };

  return (
    <div className="lookup" onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
      <input
        ref={input}
        id={id}
        type="text"
        role="combobox"
        autoComplete="off"
        className={controlClass}
        value={search}
        placeholder={summary ? "اكتب عشان تغيّر المكان" : placeholder}
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && found[active] ? `${listId}-${active}` : undefined}
        aria-invalid={invalid}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onChange={(event) => { setSearch(event.target.value); setActive(0); setOpen(true); }}
        onKeyDown={onKeyDown}
      />
      {open && (
        <ul id={listId} role="listbox" className="lookup-list" onMouseDown={(event) => event.preventDefault()}>
          {found.map((choice, index) => (
            <li key={choice.key} id={`${listId}-${index}`} role="option" aria-selected={index === active} onMouseEnter={() => setActive(index)} onClick={() => choose(choice)}>
              <b>{choice.label}</b>{choice.hint && <small>{choice.hint}</small>}
            </li>
          ))}
          {found.length === 0 && <li className="lookup-empty">{empty ?? "مفيش نتايج"}</li>}
        </ul>
      )}
      {summary && <p className="lookup-summary">{summary}</p>}
    </div>
  );
}
