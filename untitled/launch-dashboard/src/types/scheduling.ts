export type OrbitType = 'LEO' | 'SSO' | 'GTO' | 'MEO' | 'GEO'

export interface ScheduleRequest {
    startRange: string;
    endRange: string;
    orbit: OrbitType;
    satelliteIds: number[];
    preferredPadId?: number;
    preferredRocketId?: number;
    minBufferHours?: number;
}

export interface ScheduleSuggestion {
    score: number;
    suggestedWindowStart: string;
    suggestedWindowEnd: string;
    padId: number;
    rocketId: number;
    metrics?: {
        padUtilization?: number;
        totalMass?: number;
        capacityUse?: number;
    };
    reasons?: string[];
    alternatives?: Array<{
        score: number;
        windowStart: string;
        windowEnd: string;
        padId: number;
        rocketId: number;
    }>;
    message?: string;
}
