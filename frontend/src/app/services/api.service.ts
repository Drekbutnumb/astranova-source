import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { 
  Mission, Rocket, Pad, Satellite, LaunchSite, 
  ScheduleRequest, ScheduleSuggestion, KpiData, ApiResponse,
  CommandCenterData, Alert, ActivityEvent, SystemStatus
} from '../models';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = environment.apiBaseUrl;
  private aiBaseUrl = environment.aiBaseUrl;

  constructor(private http: HttpClient) {}

  // ==================== HELPERS ====================
  private unwrapArray<T>(response: any): T[] {
    if (Array.isArray(response)) return response;
    if (response?.content && Array.isArray(response.content)) return response.content;
    if (response?.items && Array.isArray(response.items)) return response.items;
    return [];
  }

  private buildParams(params: Record<string, any>): HttpParams {
    let httpParams = new HttpParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && String(value).length > 0) {
        httpParams = httpParams.set(key, String(value));
      }
    });
    return httpParams;
  }

  // ==================== COMMAND CENTER ====================
  getCommandCenterData(): Observable<CommandCenterData> {
    return this.http.get<CommandCenterData>(`${this.baseUrl}/command-center`);
  }

  getSystemHealth(): Observable<SystemStatus> {
    return this.http.get<SystemStatus>(`${this.baseUrl}/command-center/health`);
  }

  // ==================== ALERTS ====================
  getAlerts(): Observable<Alert[]> {
    return this.http.get<Alert[]>(`${this.baseUrl}/alerts`);
  }

  getActiveAlerts(): Observable<Alert[]> {
    return this.http.get<Alert[]>(`${this.baseUrl}/alerts/active`);
  }

  getAlertById(id: number): Observable<Alert> {
    return this.http.get<Alert>(`${this.baseUrl}/alerts/${id}`);
  }

  createAlert(alert: Partial<Alert>): Observable<Alert> {
    return this.http.post<Alert>(`${this.baseUrl}/alerts`, alert);
  }

  acknowledgeAlert(id: number): Observable<Alert> {
    return this.http.patch<Alert>(`${this.baseUrl}/alerts/${id}/acknowledge`, {});
  }

  resolveAlert(id: number, resolvedBy?: string): Observable<Alert> {
    return this.http.patch<Alert>(`${this.baseUrl}/alerts/${id}/resolve`, { resolvedBy });
  }

  dismissAlert(id: number): Observable<Alert> {
    return this.http.patch<Alert>(`${this.baseUrl}/alerts/${id}/dismiss`, {});
  }

  deleteAlert(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/alerts/${id}`);
  }

  // ==================== ACTIVITY ====================
  getRecentActivity(limit: number = 20): Observable<ActivityEvent[]> {
    return this.http.get<ActivityEvent[]>(`${this.baseUrl}/activity/recent`, {
      params: { limit: limit.toString() }
    });
  }

  getActivitySince(since: string): Observable<ActivityEvent[]> {
    return this.http.get<ActivityEvent[]>(`${this.baseUrl}/activity/since`, {
      params: { since }
    });
  }

  // ==================== MISSIONS ====================
  getMissions(params: Record<string, any> = {}): Observable<Mission[]> {
    return this.http.get<any>(`${this.baseUrl}/missions`, { params: this.buildParams(params) })
      .pipe(map(res => this.unwrapArray<Mission>(res)));
  }

  getMissionById(id: number | string): Observable<Mission> {
    return this.http.get<Mission>(`${this.baseUrl}/missions/${id}`);
  }

  createMission(mission: Partial<Mission>): Observable<Mission> {
    return this.http.post<Mission>(`${this.baseUrl}/missions`, mission);
  }

  updateMission(id: number | string, mission: Partial<Mission>): Observable<Mission> {
    return this.http.put<Mission>(`${this.baseUrl}/missions/${id}`, mission);
  }

  updateMissionStatus(id: number | string, status: string): Observable<Mission> {
    return this.http.patch<Mission>(`${this.baseUrl}/missions/${id}/status`, { status });
  }

  deleteMission(id: number | string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/missions/${id}`);
  }

  getMissionsByStatus(status: string): Observable<Mission[]> {
    return this.getMissions({ status });
  }

  getMissionsByDateRange(from: string, to: string): Observable<Mission[]> {
    return this.getMissions({ from, to });
  }

  // ==================== ROCKETS ====================
  getRockets(params: Record<string, any> = {}): Observable<Rocket[]> {
    return this.http.get<any>(`${this.baseUrl}/rockets`, { params: this.buildParams(params) })
      .pipe(map(res => this.unwrapArray<Rocket>(res)));
  }

  getRocketById(id: number | string): Observable<Rocket> {
    return this.http.get<Rocket>(`${this.baseUrl}/rockets/${id}`);
  }

  getAvailableRockets(): Observable<Rocket[]> {
    return this.getRockets({ status: 'READY' });
  }

  createRocket(rocket: Partial<Rocket>): Observable<Rocket> {
    return this.http.post<Rocket>(`${this.baseUrl}/rockets`, rocket);
  }

  updateRocket(id: number | string, rocket: Partial<Rocket>): Observable<Rocket> {
    return this.http.put<Rocket>(`${this.baseUrl}/rockets/${id}`, rocket);
  }

  deleteRocket(id: number | string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/rockets/${id}`);
  }

  // ==================== PADS ====================
  getPads(params: Record<string, any> = {}): Observable<Pad[]> {
    return this.http.get<any>(`${this.baseUrl}/pads`, { params: this.buildParams(params) })
      .pipe(map(res => this.unwrapArray<Pad>(res)));
  }

  getPadById(id: number | string): Observable<Pad> {
    return this.http.get<Pad>(`${this.baseUrl}/pads/${id}`);
  }

  getAvailablePads(): Observable<Pad[]> {
    return this.getPads({ status: 'ACTIVE' });
  }

  createPad(pad: Partial<Pad>): Observable<Pad> {
    return this.http.post<Pad>(`${this.baseUrl}/pads`, pad);
  }

  updatePad(id: number | string, pad: Partial<Pad>): Observable<Pad> {
    return this.http.put<Pad>(`${this.baseUrl}/pads/${id}`, pad);
  }

  deletePad(id: number | string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/pads/${id}`);
  }

  // ==================== SATELLITES ====================
  getSatellites(params: Record<string, any> = {}): Observable<Satellite[]> {
    return this.http.get<any>(`${this.baseUrl}/satellites`, { params: this.buildParams(params) })
      .pipe(map(res => this.unwrapArray<Satellite>(res)));
  }

  getSatelliteById(id: number | string): Observable<Satellite> {
    return this.http.get<Satellite>(`${this.baseUrl}/satellites/${id}`);
  }

  getSatellitesByCustomer(customer: string): Observable<Satellite[]> {
    return this.getSatellites({ customer });
  }

  getAvailableSatellites(): Observable<Satellite[]> {
    return this.getSatellites({ available: true });
  }

  createSatellite(satellite: Partial<Satellite>): Observable<Satellite> {
    return this.http.post<Satellite>(`${this.baseUrl}/satellites`, satellite);
  }

  updateSatellite(id: number | string, satellite: Partial<Satellite>): Observable<Satellite> {
    return this.http.put<Satellite>(`${this.baseUrl}/satellites/${id}`, satellite);
  }

  deleteSatellite(id: number | string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/satellites/${id}`);
  }

  // ==================== LAUNCH SITES ====================
  getLaunchSites(params: Record<string, any> = {}): Observable<LaunchSite[]> {
    return this.http.get<any>(`${this.baseUrl}/launch-sites`, { params: this.buildParams(params) })
      .pipe(map(res => this.unwrapArray<LaunchSite>(res)));
  }

  getLaunchSiteById(id: number | string): Observable<LaunchSite> {
    return this.http.get<LaunchSite>(`${this.baseUrl}/launch-sites/${id}`);
  }

  createLaunchSite(site: Partial<LaunchSite>): Observable<LaunchSite> {
    return this.http.post<LaunchSite>(`${this.baseUrl}/launch-sites`, site);
  }

  updateLaunchSite(id: number | string, site: Partial<LaunchSite>): Observable<LaunchSite> {
    return this.http.put<LaunchSite>(`${this.baseUrl}/launch-sites/${id}`, site);
  }

  deleteLaunchSite(id: number | string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/launch-sites/${id}`);
  }

  // ==================== AI SCHEDULING ====================
  suggestSchedule(request: ScheduleRequest): Observable<ScheduleSuggestion> {
    return this.http.post<ScheduleSuggestion>(`${this.aiBaseUrl}/schedule/suggest`, request);
  }

  autoBookSchedule(request: ScheduleRequest): Observable<ScheduleSuggestion> {
    return this.http.post<ScheduleSuggestion>(`${this.aiBaseUrl}/schedule/autobook`, request);
  }

  // ==================== DEMO MODE ====================
  getDemoStatus(): Observable<{ active: boolean; message: string }> {
    return this.http.get<{ active: boolean; message: string }>(`${this.baseUrl}/demo/status`);
  }

  enableDemoMode(): Observable<{ success: boolean; message: string; created: number }> {
    return this.http.post<{ success: boolean; message: string; created: number }>(`${this.baseUrl}/demo/enable`, {});
  }

  disableDemoMode(): Observable<{ success: boolean; message: string; removed: number }> {
    return this.http.post<{ success: boolean; message: string; removed: number }>(`${this.baseUrl}/demo/disable`, {});
  }

  toggleDemoMode(): Observable<{ success: boolean; message: string; created?: number; removed?: number }> {
    return this.http.post<{ success: boolean; message: string }>(`${this.baseUrl}/demo/toggle`, {});
  }

  refreshDemoData(): Observable<{ success: boolean; message: string; removed: number; created: number }> {
    return this.http.post<{ success: boolean; message: string; removed: number; created: number }>(`${this.baseUrl}/demo/refresh`, {});
  }

  // ==================== ANALYTICS ====================
  getKpis(): Observable<KpiData> {
    return this.http.get<KpiData>(`${this.baseUrl}/analytics/kpis`);
  }

  getStatusDistribution(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/analytics/status-distribution`);
  }

  getUtilizationMetrics(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/analytics/utilization`);
  }

  getLaunchCadence(startDate?: string, endDate?: string): Observable<any[]> {
    const params: Record<string, any> = {};
    if (startDate) params['startDate'] = startDate;
    if (endDate) params['endDate'] = endDate;
    return this.http.get<any[]>(`${this.baseUrl}/analytics/launch-cadence`, { 
      params: this.buildParams(params) 
    });
  }

  // ==================== GENERIC API TESTER ====================
  testEndpoint(
    method: string,
    endpoint: string,
    body?: any,
    headers?: Record<string, string>
  ): Observable<{ status: number; data: any; duration: number }> {
    const start = performance.now();
    const url = endpoint.startsWith('http') ? endpoint : `${this.baseUrl}${endpoint}`;
    
    const options: any = { 
      observe: 'response' as const,
      headers 
    };

    let request$: Observable<any>;
    const upperMethod = method.toUpperCase();

    switch (upperMethod) {
      case 'GET':
        request$ = this.http.get(url, { ...options, params: body });
        break;
      case 'POST':
        request$ = this.http.post(url, body, options);
        break;
      case 'PUT':
        request$ = this.http.put(url, body, options);
        break;
      case 'DELETE':
        request$ = this.http.delete(url, options);
        break;
      case 'PATCH':
        request$ = this.http.patch(url, body, options);
        break;
      default:
        request$ = this.http.get(url, options);
    }

    return request$.pipe(
      map((response: any) => ({
        status: response.status,
        data: response.body,
        duration: Math.round(performance.now() - start)
      })),
      catchError(error => {
        return throwError(() => ({
          status: error.status || 0,
          data: error.error || { error: error.message },
          duration: Math.round(performance.now() - start)
        }));
      })
    );
  }
}

// ==================== ERROR HANDLER ====================
export function handleApiError(error: any): { title: string; message: string; details?: string[] } {
  if (error?.status) {
    const status = error.status;
    const data = error.error || error.data;
    
    switch (status) {
      case 400:
        return { 
          title: 'Validation Error', 
          message: data?.message || 'Invalid request data',
          details: data?.details || []
        };
      case 404:
        return { title: 'Not Found', message: data?.message || 'Resource not found' };
      case 409:
        return { title: 'Conflict', message: data?.message || 'Resource conflict detected' };
      case 500:
        return { title: 'Server Error', message: 'Internal server error. Please try again later.' };
      default:
        return { title: 'Error', message: data?.message || 'An unexpected error occurred' };
    }
  } else if (error?.message) {
    return { title: 'Network Error', message: 'Unable to connect to the server. Please check your connection.' };
  }
  return { title: 'Error', message: 'An unexpected error occurred' };
}
