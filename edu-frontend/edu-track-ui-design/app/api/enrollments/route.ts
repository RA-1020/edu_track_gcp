export async function GET() {
  try {
    const url = `${process.env.NEXT_PUBLIC_ENROLL_API}/enrollments`;

    const res = await fetch(url, { cache: "no-store" });

    if (!res.ok) {
      return Response.json(
        { error: "Failed to fetch enrollments" },
        { status: res.status }
      );
    }

    const data = await res.json();
    return Response.json(data);

  } catch (err) {
    return Response.json(
      { error: "Enrollments API unreachable" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const url = `${process.env.NEXT_PUBLIC_ENROLL_API}/enrollments`;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      body: JSON.stringify(body),
    });

    const data = await res.json();

    if (!res.ok) {
      return Response.json(
        { error: "Enrollment failed", details: data },
        { status: res.status }
      );
    }

    return Response.json(data);

  } catch (err) {
    return Response.json(
      { error: "Enrollment API unreachable" },
      { status: 500 }
    );
  }
}
