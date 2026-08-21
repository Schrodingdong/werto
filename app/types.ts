export interface Location {
  latitude: number;
  longitude: number;
};

export type Restaurant = {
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