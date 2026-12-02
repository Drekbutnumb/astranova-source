import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-animated-header',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <header class="relative z-50 border-b border-white/10 backdrop-blur-xl bg-black/30">
      <div class="container mx-auto px-6 py-4">
        <div class="flex items-center justify-between">
          <!-- Logo & Title -->
          <div class="flex items-center gap-4">
            <div class="relative">
              <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 via-purple-500 to-pink-500 flex items-center justify-center animate-gradient">
                <i-lucide name="rocket" class="w-6 h-6 text-white"></i-lucide>
              </div>
              <div class="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
            </div>
            <div>
              <h1 class="text-2xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                AstraNova Launch Scheduler
              </h1>
              <p class="text-xs text-gray-400">Mission Control System v2.0</p>
            </div>
          </div>

          <!-- Team Members Ticker -->
          <div class="hidden md:flex items-center gap-4">
            <div class="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10">
              <i-lucide name="users" class="w-4 h-4 text-purple-400"></i-lucide>
              <span class="text-sm text-gray-300">Team:</span>
              <div class="overflow-hidden w-32">
                <div class="animate-marquee whitespace-nowrap">
                  @for (member of teamMembers; track $index) {
                    <span class="text-cyan-400 mx-2">{{ member }}</span>
                  }
                </div>
              </div>
            </div>
            
            <!-- Status Indicator -->
            <div class="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/10 border border-green-500/30">
              <div class="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span class="text-xs text-green-400">System Online</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  `,
  styles: [`
    @keyframes marquee {
      0% { transform: translateX(0); }
      100% { transform: translateX(-50%); }
    }
    
    .animate-marquee {
      animation: marquee 10s linear infinite;
    }
    
    .animate-gradient {
      background-size: 200% 200%;
      animation: gradient 3s ease infinite;
    }
    
    @keyframes gradient {
      0% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
      100% { background-position: 0% 50%; }
    }
  `]
})
export class AnimatedHeaderComponent {
  teamMembers = ['Ghazi Slema', 'Arij Ncibi', 'Eya Zerai', 'Ghazi Slema', 'Arij Ncibi', 'Eya Zerai'];
}
