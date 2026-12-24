import { Component, HostListener, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { HttpContext } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, catchError, debounceTime, forkJoin, of, switchMap } from 'rxjs';
import { AcoesApiService, CarteirasApiService, CorretorasApiService, InsightsApiService } from '../core/api/api.services';
import { MarketIndicator } from '../core/api/api.models';
import { SILENT_HTTP_ERROR } from '../core/api/silent-http-error';
import { formatMoney } from '../shared/money.util';
import { NotificationService } from '../core/feedback/notification.service';
import { ThemeService } from '../core/theme/theme.service';
import { AuthService } from '../core/auth/auth.service';
import { SpotlightDirective } from '../shared/spotlight.directive';

@Component({selector:'app-app-layout',standalone:true,imports:[RouterLink,RouterLinkActive,RouterOutlet,SpotlightDirective],templateUrl:'./app-layout.component.html',styleUrls:['./app-layout.component.scss','../../notification-position.scss']})
export class AppLayoutComponent {
  readonly menuOpen=signal(false); readonly accountOpen=signal(false); readonly sidebarCollapsed=signal(false); readonly adminOpen=signal(false); readonly navigationSearch=signal('');
  readonly marketIndicators=signal<MarketIndicator[]>([]); readonly searchResults=signal<{label:string; detail:string; route:string[]}[]>([]); readonly searching=signal(false); readonly searchUnavailable=signal(false);
  private readonly searchInput = new Subject<string>();
  readonly notifications=inject(NotificationService); readonly themeService=inject(ThemeService); readonly auth=inject(AuthService); private readonly router=inject(Router);
  private readonly assetsApi=inject(AcoesApiService); private readonly portfoliosApi=inject(CarteirasApiService); private readonly brokersApi=inject(CorretorasApiService); private readonly insightsApi=inject(InsightsApiService);
  constructor() {
    this.insightsApi.indicators(new HttpContext().set(SILENT_HTTP_ERROR,true)).pipe(catchError(()=>of([])),takeUntilDestroyed()).subscribe(items=>this.marketIndicators.set(items));
    this.searchInput.pipe(debounceTime(250),switchMap(query=>{
      if(query.length<2){this.searching.set(false);this.searchResults.set([]);return of(null);}
      this.searching.set(true);this.searchUnavailable.set(false);
      const unavailable=()=>{this.searchUnavailable.set(true);return of({content:[]});};
      return forkJoin({assets:this.assetsApi.list(0,100).pipe(catchError(unavailable)),portfolios:this.portfoliosApi.list(0,100).pipe(catchError(unavailable)),brokers:this.brokersApi.list(0,100).pipe(catchError(unavailable))});
    }),takeUntilDestroyed()).subscribe(result=>{
      if(!result)return; const query=this.navigationSearch().trim().toLocaleLowerCase('pt-BR');
      const matches=(value:string)=>value.toLocaleLowerCase('pt-BR').includes(query);
      this.searchResults.set([...result.assets.content.filter(item=>matches(`${item.ticker} ${item.nomeEmpresa}`)).map(item=>({label:item.ticker,detail:item.nomeEmpresa,route:['/historico',String(item.id)]})),...result.portfolios.content.filter(item=>matches(item.nome)).map(item=>({label:item.nome,detail:'Carteira',route:['/dashboard',String(item.id)]})),...result.brokers.content.filter(item=>matches(`${item.nomeFantasia ?? ''} ${item.razaoSocial} ${item.cnpj}`)).map(item=>({label:item.nomeFantasia || item.razaoSocial,detail:'Corretora',route:['/corretoras']}))].slice(0,10));
      this.searching.set(false);
    });
  }
  updateSearch(value:string):void { this.navigationSearch.set(value); this.searchInput.next(value.trim().toLocaleLowerCase('pt-BR')); }
  clearSearch():void { this.updateSearch(''); this.searchResults.set([]); }
  marketValue(item:MarketIndicator):string { if(item.disponibilidade !== 'AVAILABLE' || item.valor===null || !Number.isFinite(item.valor))return 'Indisponível'; if(item.codigo==='IBOV')return new Intl.NumberFormat('pt-BR',{maximumFractionDigits:0}).format(item.valor); if(item.codigo==='CDI')return `${item.valor.toLocaleString('pt-BR')}% a.a.`; return formatMoney(item.valor); }
  isOverviewRoute():boolean { return this.router.url === '/visao-geral' || this.router.url === '/dashboard' || this.router.url.startsWith('/dashboard/'); }
  initials(name:string,email:string):string { const source=(name||'').trim() || (email||'').split('@')[0]; const parts=source.split(/\s+/).filter(Boolean); return (parts.length>1 ? parts[0][0]+parts[parts.length-1][0] : source.slice(0,2)).toUpperCase(); }
  matchesNavigation(label:string):boolean { return label.toLocaleLowerCase('pt-BR').includes(this.navigationSearch().trim().toLocaleLowerCase('pt-BR')); }
  toggleAccount():void { this.accountOpen.update(v=>!v); }
  closeMenus():void { this.accountOpen.set(false); this.menuOpen.set(false); }
  switchAccount():void { this.closeMenus(); this.auth.logout().subscribe(()=>this.router.navigateByUrl('/login',{replaceUrl:true})); }
  @HostListener('document:keydown.escape') onEscape():void { this.closeMenus(); this.clearSearch(); }
  @HostListener('document:click',['$event']) onDocumentClick(event:MouseEvent):void { const target=event.target as HTMLElement; if(!target.closest('.account-control')) this.accountOpen.set(false); }
}
