'use client'

import { GL } from "@/components/gl";
import { Leva } from "leva";

export default function Home() {
  return (
    <>
      <div className="w-full h-screen">
        <GL hovering={false} />
      </div>
      <Leva hidden />
    </>
  );
}
