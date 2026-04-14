"use server";

import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";
import { revalidatePath } from "next/cache";

async function getColumnMap() {
  const cols = await prisma.colColumn.findMany({
    select: { id: true, name: true },
  });
  return Object.fromEntries(cols.map((c) => [c.name, c.id]));
}

export async function getAllAdminColleges() {
  const colMap = await getColumnMap();
  const columnIds = Object.values(colMap).filter(Boolean);

  const colleges = await prisma.college.findMany({
    include: {
      cells: {
        where: columnIds.length > 0 ? { columnId: { in: columnIds } } : undefined,
        select: { columnId: true, value: true },
      },
      streams: true,
      rankings: true,
      cutoffs: true,
      scholarships: true,
    },
    orderBy: [{ rowOrder: "asc" }, { createdAt: "desc" }],
  });

  const getCell = (cCells: any[], name: string) => {
    const colId = colMap[name];
    if (!colId) return null;
    return cCells.find(c => c.columnId === colId)?.value ?? null;
  };

  return colleges.map(c => {
    const cells = c.cells;
    const name = getCell(cells, "Name") as string || "";
    const statusObj = getCell(cells, "Status") as any;
    const status = statusObj?.id || "draft";
    const typesRaw = getCell(cells, "Types") as any;
    const types = Array.isArray(typesRaw) ? typesRaw.map((v: any) => v.label) : [];
    
    return {
      id: c.id,
      name,
      location: getCell(cells, "Location") as string || "",
      state: (getCell(cells, "State") as any)?.id || "",
      types,
      established: getCell(cells, "Established") as number || "",
      status,
      featured: getCell(cells, "Featured") === true,
      streams: c.streams.map(s => ({
        id: s.id,
        name: s.name,
        courses: s.courses,
        feeMin: s.feeMin,
        feeMax: s.feeMax,
        duration: s.duration || ""
      })),
      approvals: Array.isArray(getCell(cells, "Approvals")) ? (getCell(cells, "Approvals") as any).map((v:any)=>v.label) : [],
      amenities: Array.isArray(getCell(cells, "Amenities")) ? (getCell(cells, "Amenities") as any).map((v:any)=>v.label) : [],
      description: getCell(cells, "Description") as string || "",
      coverImage: (getCell(cells, "Cover Image") as any)?.url || "",
      galleryImages: Array.isArray(getCell(cells, "Gallery")) 
          ? (getCell(cells, "Gallery") as any).map((i:any)=>i.url || "") 
          : (getCell(cells, "Gallery") as any)?.items?.map((i:any)=>i.url || "") || [],
      rankings: c.rankings,
      avgPackage: getCell(cells, "Avg Package") as string | number || "",
      highestPackage: getCell(cells, "Highest Package") as string | number || "",
      placementPct: getCell(cells, "Placement %") as string | number || "",
      topRecruiters: Array.isArray(getCell(cells, "Top Recruiters")) ? (getCell(cells, "Top Recruiters") as any).map((v:any)=>v.label) : [],
      admissionInfo: getCell(cells, "Admission Info") as string || "",
      documentsRequired: Array.isArray(getCell(cells, "Documents Required")) ? (getCell(cells, "Documents Required") as any).map((v:any)=>v.label) : [],
      cutoffs: c.cutoffs,
      contactPhone: getCell(cells, "Contact Phone") as string || "",
      contactEmail: getCell(cells, "Contact Email") as string || "",
      website: getCell(cells, "Website") as string || "",
      views: c.id * 13 % 1000, // mock views since it doesn't exist
    };
  });
}

export async function saveAdminCollege(data: any) {
  // if id matches standard, we upsert. if id > 1000000000 limit, it's new
  // However, data.id might be a temp Date.now() timestamp if new.
  // We'll trust data.id < 100000000 to be real update.
  const isUpdate = data.id && data.id < 1000000000000;

  const colMap = await getColumnMap();

  let collegeId = data.id;
  if (!isUpdate) {
    const nc = await prisma.college.create({ data: {} });
    collegeId = nc.id;
  }

  // UPSERT cells
  const setCell = async (name: string, value: any) => {
    const cid = colMap[name];
    if (!cid) return;
    await prisma.colCell.upsert({
      where: { collegeId_columnId: { collegeId, columnId: cid } },
      create: { collegeId, columnId: cid, value },
      update: { value }
    });
  };

  await setCell("Name", data.name);
  await setCell("Location", data.location);
  await setCell("State", { id: data.state, label: data.state, color: "#e0f2fe" });
  await setCell("Types", (data.types || []).map((t: string) => ({ id: t.toLowerCase(), label: t, color: "#dbeafe" })));
  await setCell("Established", data.established ? Number(data.established) : null);
  await setCell("Status", { id: data.status, label: data.status === "published" ? "Published" : "Draft", color: data.status === "published" ? "#059669" : "#a1a1aa" });
  await setCell("Featured", !!data.featured);
  
  await setCell("Approvals", (data.approvals || []).map((t: string) => ({ id: t, label: t, color: "#e0f2fe" })));
  await setCell("Amenities", (data.amenities || []).map((t: string) => ({ id: t, label: t, color: "#e0f2fe" })));
  await setCell("Description", data.description);
  await setCell("Cover Image", { url: data.coverImage, name: "cover.jpg" });
  await setCell("Gallery", { items: (data.galleryImages || []).filter(Boolean).map((u: string) => ({ url: u, name: "img.jpg" })) });

  await setCell("Avg Package", data.avgPackage ? Number(data.avgPackage) : null);
  await setCell("Highest Package", data.highestPackage ? Number(data.highestPackage) : null);
  await setCell("Placement %", data.placementPct ? Number(data.placementPct) : null);
  await setCell("Top Recruiters", (data.topRecruiters || []).map((t: string) => ({ id: t, label: t, color: "#e0f2fe" })));
  
  await setCell("Admission Info", data.admissionInfo);
  await setCell("Documents Required", (data.documentsRequired || []).map((t: string) => ({ id: t, label: t, color: "#e0f2fe" })));
  
  await setCell("Contact Phone", data.contactPhone);
  await setCell("Contact Email", data.contactEmail);
  await setCell("Website", data.website);

  // Rebuild relational tables (clearing old entries)
  await prisma.stream.deleteMany({ where: { collegeId } });
  if (data.streams && data.streams.length > 0) {
    await prisma.stream.createMany({
      data: data.streams.map((s: any) => ({
        collegeId,
        name: s.name,
        duration: s.duration,
        courses: s.courses || [],
        feeMin: Number(s.feeMin) || 0,
        feeMax: Number(s.feeMax) || 0,
      }))
    });
  }

  await prisma.ranking.deleteMany({ where: { collegeId } });
  if (data.rankings && data.rankings.length > 0) {
    await prisma.ranking.createMany({
      data: data.rankings.map((r: any) => ({
        collegeId,
        body: r.body,
        rank: r.rank,
        year: Number(r.year) || null,
      }))
    });
  }

  await prisma.cutoff.deleteMany({ where: { collegeId } });
  if (data.cutoffs && data.cutoffs.length > 0) {
    await prisma.cutoff.createMany({
      data: data.cutoffs.map((c: any) => ({
        collegeId,
        exam: c.exam,
        category: c.category,
        value: c.value,
      }))
    });
  }

  revalidatePath("/admin/colleges");
  return collegeId;
}

export async function deleteAdminCollege(id: number) {
  await prisma.college.delete({ where: { id } });
  revalidatePath("/admin/colleges");
}
