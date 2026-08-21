"use client";
import { Button } from "@/components/ui/button";
import MapComponent from "./components/MapComponent";
import { Restaurant } from "./types";
import { Marker, Popup } from "maplibre-gl";
import { useState } from "react";

export default function Home() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [randRest, setRandRest] = useState<Restaurant | undefined>(undefined);
  function getNearbyRestaurants() {
    fetch("/api/restaurants")
      .then((response) => {
        if (!response.ok)
          throw new Error("Failed to fetch restaurants");

        return response.json();
      })
      .then((data: { places: Restaurant[] }) => {
        setRestaurants(data.places);
      })
      .catch(console.error);
  }
  function selectRandomRestaurant() {
    const rand = Math.floor(Math.random() * restaurants.length)
    console.log(restaurants[rand]);
    setRandRest(restaurants[rand])
  }

  return (
    <div className="relative flex flex-col h-screen">
      {
        randRest && (
          <div className="z-50 absolute top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%]">
            {randRest.displayName.text}
            {randRest.location.latitude}
            {randRest.location.longitude}
          </div>
        )
      }
      <MapComponent restaurants={restaurants} />
      <div className="w-full z-50 bottom-0 bg-amber-50">
        <div className="p-4">
          <Button
            onClick={() => getNearbyRestaurants()}>
            Nearby restaurants
          </Button>
          <Button
            onClick={() => selectRandomRestaurant()}>
            Select random
          </Button>
        </div>
      </div>
    </div>
  );
}
