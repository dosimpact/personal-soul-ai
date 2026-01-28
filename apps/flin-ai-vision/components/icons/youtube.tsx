export const YoutubeIcon = ({
  size = 20,
  fill = "EC003F",
}: {
  size: number;
  fill: string;
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      xmlns="http://www.w3.org/2000/svg"
      style={{ color: fill }}
    >
      <title>YoutubeIcon</title>
      <path
        d="M3 14.5C3 15.8807 4.11929 17 5.5 17H14.5C15.8807 17 17 15.8807 17 14.5V5.5C17 4.11929 15.8807 3 14.5 3H5.5C4.11929 3 3 4.11929 3 5.5V14.5Z"
        fill="currentColor"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M8.5 7L12.5 10L8.5 13V7Z"
        fill="white"
      />
    </svg>
  );
};
