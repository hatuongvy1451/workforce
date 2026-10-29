import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Role } from '../common/enums/role.enum';
import { UserService } from '../services/user.service';

async function run() {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error'] });
  const config = app.get(ConfigService);
  const users = app.get(UserService);

  const email = config.getOrThrow<string>('ADMIN_EMAIL');
  const password = config.getOrThrow<string>('ADMIN_PASSWORD');

  if (await users.findByEmail(email)) {
    console.log('Tài khoản admin đã tồn tại:', email);
  } else {
    await users.create({ email, password, role: Role.ADMIN });
    console.log('Đã tạo tài khoản admin:', email);
  }
  await app.close();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});