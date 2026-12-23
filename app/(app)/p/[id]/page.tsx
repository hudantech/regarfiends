import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Feed from "@/components/feed/Feed";
import { getCatalog, getCurrentUser, getFeed, getFrontPage, getPost } from "@/lib/data";
import { formatRupiah } from "@/lib/format";
import { isSignedIn } from "@/lib/session";
import { postPath, shareText } from "@/lib/share";

// Front page: tujuan tautan bagikan. Konten yang dibuka, lalu konten lain dari kreator yang sama. Pratinjau (Open Graph) dibaca WhatsApp, Facebook, X, dll.

export async function generateStaticParams() {
  return (await getFeed()).map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/p/[id]">): Promise<Metadata> {
  const post = await getPost((await params).id);
  if (!post) return {};
  const title = shareText(post.title, post.caption, post.creator.username);
  const product = post.products[0];
  const description = [product && `${product.name} · ${formatRupiah(product.price)}`, post.caption].filter(Boolean).join(" — ").slice(0, 200);
  const image = post.media.kind === "carousel" ? post.media.images[0] : (product?.image ?? "/brand/RF_Logo_Primary_RGB.png");
  return {
    title,
    description,
    alternates: { canonical: postPath(post.id) },
    openGraph: {
      type: post.media.kind === "video" ? "video.other" : "article",
      siteName: "Regarfriends",
      title,
      description,
      url: postPath(post.id),
      images: [{ url: image }],
      ...(post.media.kind === "video" ? { videos: [{ url: post.media.src, type: "video/mp4" }] } : {}),
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default function PostPage({ params }: PageProps<"/p/[id]">) {
  // Kerangka hitam seperti reel tampil instan; isi konten mengalir setelah params terbaca.
  return (
    <Suspense fallback={<div className="size-full bg-media-black md:bg-canvas" aria-busy />}>
      <PostFeed params={params} />
    </Suspense>
  );
}

async function PostFeed({ params }: Pick<PageProps<"/p/[id]">, "params">) {
  const { id } = await params;
  const [items, { creator: me }, catalog] = await Promise.all([getFrontPage(id), getCurrentUser(), getCatalog()]);
  if (items.length === 0) notFound();
  return <Feed items={items} creator={items[0].creator} me={me} catalog={catalog} signedIn={isSignedIn()} />;
}
