import type { ReactNode } from "react";

import s from "./PageHead.module.css";

export function PageHead({ index, kicker, title, children }: { index: string; kicker: string; title: ReactNode; children?: ReactNode }) {
  return (
    <header className={s.head}>
      <p className={s.kicker}>
        <span>{index}</span>
        {kicker}
      </p>
      <h1 className={s.title}>{title}</h1>
      {children && <div className={s.aside}>{children}</div>}
    </header>
  );
}
