export async function GET() {
  try {
    const url = `${process.env.NEXT_PUBLIC_COURSES_API}/courses`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) {
      return Response.json(
        { error: "Failed to fetch courses" },
        { status: res.status }
      );
    }
    const data = await res.json();
    return Response.json(data);
  } catch (err) {
    return Response.json(
      { error: "Courses API unreachable" },
      { status: 500 }
    );
  }
}
