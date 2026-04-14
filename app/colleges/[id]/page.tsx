import type { Metadata } from "next";
import { getCollegeDetail } from "@/lib/college-service";
import { notFound } from "next/navigation";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import CollegeDetail from "./CollegeDetail";

type Props = { params: Promise<{ id: string }> };

function parseId(id: string): number | null {
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? n : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const numId = parseId(id);
  if (!numId) return { title: "College Not Found" };
  const college = await getCollegeDetail(numId);
  if (!college) return { title: "College Not Found" };
  return {
    title: `${college.name} — PathFinder`,
    description: college.description?.slice(0, 160) || `Explore ${college.name}`,
  };
}

export default async function CollegePage({ params }: Props) {
  const { id } = await params;
  const numId = parseId(id);
  if (!numId) notFound();

  const college = await getCollegeDetail(numId);
  if (!college) notFound();

  return (
    <div
      style={{
        background: "#fff",
        minHeight: "100vh",
        fontFamily: "var(--font-geist-sans, system-ui, sans-serif)",
      }}
    >
      <Navbar />
      <CollegeDetail college={college} />
      <Footer />
    </div>
  );
}
