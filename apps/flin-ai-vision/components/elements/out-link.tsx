function OutLink({
  children,
  href,
}: {
  children: React.ReactNode;
  href: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="hover:cursor-pointer hover:underline"
    >
      {children}
    </a>
  );
}

export default OutLink;
