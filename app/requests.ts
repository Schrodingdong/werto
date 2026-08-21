import { readFile } from "fs/promises";
import { Location } from "./types";

export async function getNearbyRestaurants(location?: Location) {
    const data = await readFile("mock-restaurants.json", "utf-8");

    return JSON.parse(data);
}