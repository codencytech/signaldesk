import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function PATCH(
  request: Request,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    const { id } = await context.params;

    const body = await request.json();

    const actions = body.actions;

    const { data, error } = await supabase
      .from("conversations")
      .update({
        actions,
      })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("Update actions error:", error);

      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Failed to update actions" },
      { status: 500 }
    );
  }
}