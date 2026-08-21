"use client";

import { useEffect, useRef } from "react";
import { config, Map, Marker, NavigationControl, Popup } from "@maptiler/sdk";
import type { LayerSpecification } from "@maptiler/sdk";
import "@maptiler/sdk/dist/maptiler-sdk.css";

type Restaurant = {
    id: string;
    displayName: {
        text: string,
        languageCode: string
    }
    location: {
        latitude: number;
        longitude: number;
    };
};

type FillLayer = Extract<LayerSpecification, { type: "fill" }>;

const DEFAULT_CENTER: [number, number] = [-7.618869, 33.589886];

config.apiKey = process.env.NEXT_PUBLIC_MAPTILER_KEY ?? "";

function MapComponent() {
    const mapContainer = useRef<HTMLDivElement>(null);
    const map = useRef<Map | null>(null);

    useEffect(() => {
        if (!mapContainer.current || map.current) {
            return;
        }

        const mapInstance = new Map({
            container: mapContainer.current,
            center: DEFAULT_CENTER,
            zoom: 16,
            pitch: 55,
            bearing: -20,
            style: "streets-v4",
        });
        map.current = mapInstance;


        mapInstance.on("load", () => {
            const buildingLayer = mapInstance
                .getStyle()
                .layers.find(
                    (layer): layer is FillLayer =>
                        layer.type === "fill" &&
                        layer["source-layer"] === "building" &&
                        typeof layer.source === "string"
                );

            if (!buildingLayer) {
                return;
            }
        });

        const resizeObserver = new ResizeObserver(() => mapInstance.resize());
        resizeObserver.observe(mapContainer.current);

        const userMarker = new Marker({ color: "#2563eb" })
            .setLngLat(DEFAULT_CENTER)
            .addTo(mapInstance);

        let disposed = false;

        void fetch("/api/restaurants")
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to fetch restaurants");
                }

                return response.json();
            })
            .then((data: { places: Restaurant[] }) => {
                if (disposed) {
                    return;
                }

                for (const restaurant of data.places) {
                    new Marker({ color: "#dc2626" })
                        .setLngLat([
                            restaurant.location.longitude,
                            restaurant.location.latitude,
                        ])
                        .setPopup(new Popup().setText(restaurant.displayName.text))
                        .addTo(mapInstance);
                }
            })
            .catch(console.error);

        // navigator.geolocation?.getCurrentPosition((position) => {
        //     if (disposed) {
        //         return;
        //     }

        //     const location: [number, number] = [
        //         position.coords.longitude,
        //         position.coords.latitude,
        //     ];
        //     userMarker.setLngLat(location);
        //     mapInstance.flyTo({ center: location });
        // });

        return () => {
            disposed = true;
            resizeObserver.disconnect();
            mapInstance.remove();
            map.current = null;
        };
    }, []);

    return <div ref={mapContainer} className="h-screen w-full" />;
}

export default MapComponent;
