import { NextRequest, NextResponse } from "next/server";
import { getNearbyRestaurants } from "../../requests";

export async function GET(req: NextRequest) {
    const nearbyData = await getNearbyRestaurants()
    return NextResponse.json(nearbyData);
}