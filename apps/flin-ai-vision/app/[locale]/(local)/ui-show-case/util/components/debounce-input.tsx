"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { debounce } from "@/components/utils/debonuce";

let count = 0;

const someApiCall = (value: string) =>
  new Promise<string>((res) => {
    count++;
    setTimeout(() => {
      res(`success ${count} ${value}`);
    }, 1000);
  });

function DebounceInput() {
  const [value, setValue] = useState("");
  const [debouncedValue, setDebouncedValue] = useState("");

  // - 작동은 하나 ESLint 경고 발생 : debounce 함수 정적 분석 불가,
  // const changeDebouncedValue = useCallback(
  //   debounce((value: string): void => {
  //     setDebouncedValue(value);
  //   }, 1000),
  //   []
  // );

  const changeDebouncedValue = useMemo(
    () =>
      debounce((value: string) => {
        setDebouncedValue(value);
      }, 1000),
    []
  );

  useEffect(() => {
    return () => {
      changeDebouncedValue.cancel();
    };
  }, [changeDebouncedValue]);

  // const changeDebouncedValue = useMemo(
  //   () =>
  //     debounce((value: string) => {
  //       setDebouncedValue(value);
  //     }, 1000),
  //   []
  // );

  return (
    <div>
      value : {value}
      <br />
      debouncedValue: {debouncedValue}
      <Input
        type="text"
        placeholder="Debounce Input"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          changeDebouncedValue(e.target.value);
        }}
      />
    </div>
  );
}

export default DebounceInput;
