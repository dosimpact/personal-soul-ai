"use client";
import { useEffect, useState } from "react";

function useHydrate() {
  const [isHydrate, setIsHydrate] = useState(false);

  useEffect(() => {
    setIsHydrate(true);
  }, []);
  return isHydrate;
}

export default useHydrate;
