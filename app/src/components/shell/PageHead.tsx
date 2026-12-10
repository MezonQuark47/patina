import type { ReactNode } from "react";

import s from "./PageHead.module.css";

export function PageHead({ title, children, aside }: { title: ReactNode; children?: ReactNode; aside?: ReactNode }) {
  return (
    <header className={s.head}>
      <div>
        <h1 className={s.title}>{title}</h1>
        {children && <div className={s.text}>{children}</div>}
      </div>
      {aside && <div className={s.aside}>{aside}</div>}
    </header>
  );
}
