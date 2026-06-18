import { NextResponse } from "next/server";
import { extractActionsFromText } from "@/lib/gemini";
import { supabase } from "@/lib/supabase";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const text = body.text?.trim();

    if (!text) {
      return NextResponse.json(
        { error: "Text is required" },
        { status: 400 }
      );
    }

    const aiResult = await extractActionsFromText(text);

    const { data: conversation, error: conversationError } =
      await supabase
        .from("conversations")
        .insert([
          {
            source_type: "manual",
            source_content: text,
            summary: aiResult.summary,
            actions: aiResult.actions,
            urgency_score: aiResult.urgencyScore,
            category: aiResult.category,
            suggested_reply: aiResult.suggestedReply,
            key_insights: aiResult.keyInsights,
          },
        ])
        .select()
        .single();

    if (conversationError) {
      console.error(
        "Conversation insert error:",
        conversationError
      );

      return NextResponse.json(
        { error: conversationError.message },
        { status: 500 }
      );
    }

    if (
      conversation?.id &&
      Array.isArray(aiResult.actions) &&
      aiResult.actions.length > 0
    ) {
      const actionRows = aiResult.actions.map((action) => ({
        conversation_id: conversation.id,
        title: action.title,
        priority: action.priority,
        status: "pending",
        completed_at: null,
      }));

      const { error: actionsError } = await supabase
        .from("actions")
        .insert(actionRows);

      if (actionsError) {
        console.error(
          "Actions insert error:",
          actionsError
        );
      }
    }

    return NextResponse.json({
      ...conversation,

      summary: aiResult.summary,

      actions: aiResult.actions,

      urgencyScore: aiResult.urgencyScore,

      category: aiResult.category,

      suggestedReply: aiResult.suggestedReply,

      keyInsights: aiResult.keyInsights,

      productivityScore:
        aiResult.productivityScore,

      riskLevel:
        aiResult.riskLevel,

      executiveRecommendation:
        aiResult.executiveRecommendation,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "Failed to create conversation",
      },
      {
        status: 500,
      }
    );
  }
}