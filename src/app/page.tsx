import Link from "next/link";
import { Sculpture } from "./particles/sculpture";

function Item({ first, second }: { first: string; second: string }) {
  return (
    <p className="text-xs sm:text-sm">
      {first} <span className="text-lg font-bold sm:text-xl">{second}</span>
    </p>
  );
}

function ItemWithLink({
  first,
  second,
  link,
}: {
  first: string;
  second: string;
  link: string;
}) {
  return (
    <Link href={link}>
      <p className="hover:text-primary text-xs transition-colors duration-500 sm:text-sm">
        {first} <span className="text-lg font-bold sm:text-xl">{second}</span>
      </p>
    </Link>
  );
}

export default function HomePage() {
  return (
    <main className="relative grid min-h-svh grid-rows-[auto_1fr_auto] overflow-clip p-4 sm:p-8">
      <header className="relative z-10 w-fit">
        <h1 className="text-4xl max-[340px]:text-[10vw] sm:text-6xl">
          Divyanshu Pundir
        </h1>
        <div className="mt-4 flex flex-col gap-4 sm:mt-8 sm:flex-row sm:gap-8">
          <Item first="Software" second="Engineer" />
          <Item first="Product" second="Developer" />
          <Item first="Startup" second="Founder" />
        </div>
      </header>
      <Sculpture />
      <nav className="relative row-start-3 flex w-fit flex-col items-start gap-4 sm:flex-row sm:gap-8">
        <ItemWithLink first="Read" second="Blog" link="/blog" />
        <ItemWithLink
          first="Follow"
          second="GitHub"
          link="https://github.com/divyanshupundir"
        />
        <ItemWithLink
          first="Connect"
          second="LinkedIn"
          link="https://www.linkedin.com/in/divyanshu-pundir-212933145/"
        />
        <ItemWithLink
          first="View"
          second="Behance"
          link="https://www.behance.net/divyanshupundir"
        />
      </nav>
    </main>
  );
}
