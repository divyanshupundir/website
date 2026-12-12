import Link from "next/link";
import { getAllPosts, type PostData } from "@/lib/posts/data";

function PostListItemContent({
  date,
  title,
}: Pick<PostData, "date" | "title">) {
  return (
    <div className="hover:text-primary space-y-2 transition-colors duration-500">
      <div className="text-xs sm:text-sm">{date}</div>
      <p className="text-lg sm:text-xl">{title}</p>
    </div>
  );
}

function PostListItem(data: PostData) {
  if (data.externalLink) {
    return (
      <a href={data.externalLink} target="_blank" rel="noopener noreferrer">
        <PostListItemContent date={data.date} title={data.title} />
      </a>
    );
  }

  return (
    <Link href={`/blog/${data.id}`}>
      <PostListItemContent date={data.date} title={data.title} />
    </Link>
  );
}

export default function BlogPage() {
  return (
    <div className="m-4 sm:m-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl sm:text-5xl">Blog</h1>
        <ul className="mt-8 space-y-8 sm:mt-10">
          {getAllPosts().map((post) => (
            <li key={post.id}>
              <PostListItem {...post} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
