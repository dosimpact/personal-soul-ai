import { Controller, Get } from "@nestjs/common";
import { AppService } from "./app.service";
import { Public } from "./common/auth/public.decorator";
import { AuthService } from "./common/auth/auth.service";

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly authService: AuthService
  ) {}

  @Get()
  @Public()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get("auth/test")
  testAuth(): { message: string } {
    return {
      message:
        "Authentication successful! This endpoint requires valid X-Flin-Auth header.",
    };
  }
}
