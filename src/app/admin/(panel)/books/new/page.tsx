import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import { getBrand } from "@/lib/brand";
import { BookForm } from "../BookForm";

export const metadata = { title: "New book" };

export default function NewBookPage() {
  return (
    <div className="et-page">
      <Link href="/admin/books" className="et-back">
        <ArrowLeft size={15} /> Books
      </Link>
      <div className="et-page-head">
        <div>
          <h1>New book</h1>
          <p>Sell it as an e-book, a printed copy, or both.</p>
        </div>
      </div>
      <Suspense fallback={<div className="et-skel" style={{ height: 640 }} />}>
        <Form />
      </Suspense>
    </div>
  );
}

async function Form() {
  await requireAdmin("books");
  return <BookForm book={null} defaultAuthor={(await getBrand()).name} />;
}
