"use client";

import { useEffect, useRef } from "react";
import { config, Map, Marker, Popup } from "@maptiler/sdk";
import type { LayerSpecification } from "@maptiler/sdk";
import "@maptiler/sdk/dist/maptiler-sdk.css";
import { Restaurant } from "../types";

type FillLayer = Extract<LayerSpecification, { type: "fill" }>;

const DEFAULT_CENTER: [number, number] = [-7.618869, 33.589886];

config.apiKey = process.env.NEXT_PUBLIC_MAPTILER_KEY ?? "";

interface MapComponentProps {
    restaurants: Restaurant[];
}

function MapComponent({ restaurants }: MapComponentProps) {
    const mapContainer = useRef<HTMLDivElement>(null);
    const map = useRef<Map | null>(null);
    useEffect(() => {
        if (!map.current) {
            return;
        }
        restaurants.forEach(restaurant => {
            new Marker({ color: "#dc2626" })
                .setLngLat([
                    restaurant.location.longitude,
                    restaurant.location.latitude,
                ])
                .setPopup(new Popup().setText(restaurant.displayName.text))
                .addTo(map.current!);
        })
    }, [restaurants]);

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
            style: "dataviz-v4",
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

    return <div ref={mapContainer} className="flex-1 w-full" />;
}

export default MapComponent;
