export async function GET() {
  try {
    const url = `${process.env.NEXT_PUBLIC_STUDENTS_API}/students`;

    const res = await fetch(url, { cache: "no-store" });

    if (!res.ok) {
      return Response.json(
        { error: "Failed to fetch students" },
        { status: res.status }
      );
    }

    const data = await res.json();
    return Response.json(data);

  } catch (err) {
    return Response.json(
      { error: "Students API unreachable" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const url = `${process.env.NEXT_PUBLIC_STUDENTS_API}/students`;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      body: JSON.stringify(body),
    });

    const data = await res.json();

    if (!res.ok) {
      return Response.json(
        { error: "Student registration failed", details: data },
        { status: res.status }
      );
    }

    return Response.json(data);

  } catch (err) {
    return Response.json(
      { error: "Students API unreachable" },
      { status: 500 }
    );
  }
}
