import { PlateImage } from "@/components/plate/PlateImage";
import s from "./Avatar.module.css";

/** Every address gets its own little plate instead of a blank circle. */
export function Avatar({ address, size = 28 }: { address: string; size?: number }) {
  return (
    <span className={s.avatar} style={{ width: size, height: size }}>
      <PlateImage seed={`avatar:${address}`} size={96} alt="" className={s.img} />
    </span>
  );
}
