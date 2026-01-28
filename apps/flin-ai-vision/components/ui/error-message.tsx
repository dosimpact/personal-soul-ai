"use client";

import { GridLoader } from "react-spinners";

const ErrorMessage = ({
  message = "Opps! Something went wrong.",
}: {
  message?: string;
}) => {
  return (
    <div className="w-full flex flex-col justify-center items-center m-4">
      <GridLoader color={"hsl(var(--error))"} />
      <div className="text-lg font-bold mt-1">{message}</div>
    </div>
  );
};

export default ErrorMessage;
