import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

export async function GET() {
  const { data, error } = await supabase
    .from("conversations")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 },
    );
  }

  const formattedData =
    data?.map((conversation) => ({
      ...conversation,
      actions: Array.isArray(conversation.actions)
        ? [...conversation.actions].sort((a: any, b: any) => {
            if (a.completed === b.completed) return 0;
            return a.completed ? 1 : -1;
          })
        : [],
    })) ?? [];

  return NextResponse.json({
    data: formattedData,
  });
}