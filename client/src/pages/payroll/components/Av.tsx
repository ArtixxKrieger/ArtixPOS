import { avatarColor } from "../helpers";

export function Av({ name, id, sm }: { name: string; id: string; sm?: boolean }) {
  return (
    <div
      className={`${sm ? "h-7 w-7 text-[10px]" : "h-8 w-8 text-[11px]"} rounded-full ${avatarColor(id)} text-white flex items-center justify-center font-bold shrink-0`}
    >
      {(name || "?")[0].toUpperCase()}
    </div>
  );
}
