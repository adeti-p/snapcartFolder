import Grocery from "@/models/grocery.model";
import { NextRequest, NextResponse } from "next/server";
import connectDb from "@/lib/db";
import { getProductIndex } from "@/utils/invertedIndex";

export async function GET(request: NextRequest) {
  try {
    await connectDb();

    const searchParams = request.nextUrl.searchParams;
    const productId = searchParams.get("productId");
    const query = searchParams.get("query");         // FIX: was never being read
    const limit = parseInt(searchParams.get("limit") || "6");

    const groceries = await Grocery.find({});
    const plainGroceries = JSON.parse(JSON.stringify(groceries));

    const productIndex = getProductIndex();
    productIndex.buildIndex(plainGroceries);

    let recommendations;

    if (productId) {
      // Recommendations based on a specific product page
      recommendations = productIndex.getRecommendations(productId, limit);
    } else if (query) {
      // FIX: Recommendations based on search query — uses category-aware search
      recommendations = productIndex.search(query, limit);
    } else {
      // Fallback: random products when no query or productId
      const shuffled = plainGroceries.sort(() => 0.5 - Math.random());
      recommendations = shuffled.slice(0, limit);
    }

    return NextResponse.json(recommendations, { status: 200 });
  } catch (error) {
    console.error("Recommendations error:", error);
    return NextResponse.json(
      { message: `Error fetching recommendations: ${error}` },
      { status: 500 }
    );
  }
}