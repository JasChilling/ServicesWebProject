import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { SelectModule } from 'primeng/select';
import { TabsModule } from 'primeng/tabs';
import { ApiService } from '../../../core/api/api.service';
import { UserRole } from '../../../core/models';
import { ROLE_OPTIONS } from '../../../shared/domain/app-options';
import { MessageBannerComponent } from '../../../shared/ui/message-banner/message-banner.component';

@Component({
  selector: 'app-auth-page',
  imports: [
    ButtonModule,
    CommonModule,
    InputTextModule,
    MessageBannerComponent,
    PasswordModule,
    ReactiveFormsModule,
    SelectModule,
    TabsModule
  ],
  templateUrl: './auth-page.component.html'
})
export class AuthPageComponent {
  private readonly api = inject(ApiService);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly roleOptions = ROLE_OPTIONS;
  loading = false;
  error = '';

  readonly loginForm = this.fb.group({
    email: ['admin@traffic.local', [Validators.required, Validators.email]],
    password: ['password', [Validators.required]]
  });

  readonly registerForm = this.fb.group({
    name: ['Traffic Operator', [Validators.required, Validators.minLength(2)]],
    email: ['operator2@traffic.local', [Validators.required, Validators.email]],
    password: ['password', [Validators.required, Validators.minLength(6)]],
    role: ['OPERATOR' as UserRole]
  });

  async login() {
    await this.run(async () => {
      const payload = await this.api.login(this.loginForm.getRawValue());
      this.api.setSession(payload);
    });
  }

  async register() {
    await this.run(async () => {
      const payload = await this.api.register(this.registerForm.getRawValue());
      this.api.setSession(payload);
    });
  }

  private async run(action: () => Promise<void>) {
    this.error = '';
    this.loading = true;

    try {
      await action();
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'Une erreur est survenue.';
    } finally {
      this.loading = false;
    }
  }
}
