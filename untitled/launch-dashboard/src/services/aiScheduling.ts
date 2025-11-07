import api from '../lib/api'
import { ScheduleRequest, ScheduleSuggestion } from '../types/scheduling'

export async function suggestSchedule(req: ScheduleRequest) {
    const { data } = await api.post<ScheduleSuggestion>('/api/ai/schedule/suggest', req)
    return data
}

export async function autoBookSchedule(req: ScheduleRequest) {
    const { data } = await api.post<ScheduleSuggestion>('/api/ai/schedule/autobook', req)
    return data
}
