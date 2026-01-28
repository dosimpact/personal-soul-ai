import Link from "next/link";
import React, { memo } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

const NonMemoizedMarkdown = ({ children }: { children: string }) => {
  const components: Partial<Components> = {
    // @ts-expect-error ReactMarkdown component props don't match exactly with HTML element props
    code: ({ inline, className, children, ...props }) => {
      const match = /language-(\w+)/.exec(className || "");
      return !inline && match ? (
        // @ts-expect-error ReactMarkdown component props don't match exactly with HTML element props
        <pre
          {...props}
          className={`${className} text-sm w-[80dvw] md:max-w-[500px] overflow-x-scroll bg-zinc-100 p-3 rounded-lg mt-2 dark:bg-zinc-800`}
        >
          <code className={match[1]}>{children}</code>
        </pre>
      ) : (
        <code
          className={`${className} text-sm bg-zinc-100 dark:bg-zinc-800 py-0.5 px-1 rounded-md`}
          {...props}
        >
          {children}
        </code>
      );
    },
    ol: ({ children, ...props }) => {
      return (
        <ol className="list-decimal list-outside ml-4" {...props}>
          {children}
        </ol>
      );
    },
    li: ({ children, ...props }) => {
      return (
        <li className="py-1" {...props}>
          {children}
        </li>
      );
    },
    ul: ({ children, ...props }) => {
      return (
        <ul className="list-decimal list-outside ml-10" {...props}>
          {children}
        </ul>
      );
    },
    a: ({ children, ...props }) => {
      return (
        // @ts-expect-error ReactMarkdown component props don't match exactly with Next.js Link props
        <Link
          className="text-gray-300 underline hover:underline"
          target="_blank"
          rel="noreferrer"
          {...props}
        >
          {children}
        </Link>
      );
    },
    h1: ({ children, ...props }) => {
      return (
        <h1
          className="text-3xl mt-6 mb-2 leading-[1.5] text-[32px] font-bold text-gray-900 dark:text-white bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
          {...props}
        >
          {children}
        </h1>
      );
    },
    h2: ({ children, ...props }) => {
      return (
        <h2
          className="mt-6 mb-2 leading-[1.5] text-lg sm:text-2xl font-semibold text-gray-800 dark:text-gray-200"
          {...props}
        >
          {children}
        </h2>
      );
    },
    p: ({ children, ...props }) => {
      return (
        <p
          className="inline-block mb-3 sm:mb-6 p-3 sm:p-6 bg-white rounded-lg border border-gray-200 shadow-sm"
          {...props}
        >
          {children}
        </p>
      );
    },
    h3: ({ children, ...props }) => {
      return (
        <h3 className="text-xl font-semibold mt-6 mb-2" {...props}>
          {children}
        </h3>
      );
    },
    h4: ({ children, ...props }) => {
      return (
        <h4 className="text-lg font-semibold mt-6 mb-2" {...props}>
          {children}
        </h4>
      );
    },
    h5: ({ children, ...props }) => {
      return (
        <h5 className="text-base font-semibold mt-6 mb-2" {...props}>
          {children}
        </h5>
      );
    },
    h6: ({ children, ...props }) => {
      return (
        <h6 className="text-sm font-semibold mt-6 mb-2" {...props}>
          {children}
        </h6>
      );
    },
    // ** ** 의 경우
    strong: ({ children, ...props }) => {
      return (
        <strong className="font-bold bg-yellow-100" {...props}>
          {children}
        </strong>
      );
    },
    //** 의 경우
    em: ({ children, ...props }) => {
      return (
        <em className="font-bold" {...props}>
          {children}
        </em>
      );
    },
    table: ({ children, ...props }) => {
      return (
        <div className="overflow-x-auto my-4">
          <table
            className="min-w-full border-collapse border border-gray-300 dark:border-gray-700"
            {...props}
          >
            {children}
          </table>
        </div>
      );
    },
    thead: ({ children, ...props }) => {
      return (
        <thead className="bg-gray-100 dark:bg-gray-800" {...props}>
          {children}
        </thead>
      );
    },
    tbody: ({ children, ...props }) => {
      return (
        <tbody
          className="divide-y divide-gray-300 dark:divide-gray-700"
          {...props}
        >
          {children}
        </tbody>
      );
    },
    tr: ({ children, ...props }) => {
      return (
        <tr className="hover:bg-gray-50 dark:hover:bg-gray-800" {...props}>
          {children}
        </tr>
      );
    },
    th: ({ children, ...props }) => {
      return (
        <th
          className="px-4 py-2 text-left font-semibold border border-gray-300 dark:border-gray-700"
          {...props}
        >
          {children}
        </th>
      );
    },
    td: ({ children, ...props }) => {
      return (
        <td
          className="px-4 py-2 border border-gray-300 dark:border-gray-700"
          {...props}
        >
          {children}
        </td>
      );
    },
    hr: ({ ...props }) => {
      return <hr className="my-2 h-[1px] bg-gray-300" {...props} />;
    },
  };

  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {children}
    </ReactMarkdown>
  );
};

export const Markdown = memo(
  NonMemoizedMarkdown,
  (prevProps, nextProps) => prevProps.children === nextProps.children
);
