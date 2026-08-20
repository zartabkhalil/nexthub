import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';
import type { Cache } from 'cache-manager';
import { UserService } from 'src/user/user.service';

@Injectable()
export class AdminService {
  constructor(
    @Inject(CACHE_MANAGER) private readonly cacheManger: Cache,
    private readonly userService: UserService,
  ) {}

  async getUsers() {
    // await this.cacheManger.set('test-key', 'hello-world', 60_000);
    // const value = await this.cacheManger.get<string>('test-key');
    return this.userService.getUsers();
  }

  async getUserByID(id: number) {
    // await this.cacheManger.set('test-key', 'hello-world', 60_000);
    // const value = await this.cacheManger.get<string>('test-key');

    //cach key
    // const key = `user:${id}`;
    // const cachedUser = await this.cacheManger.get<User>(key);
    // if (cachedUser) {
    //   console.log('CACHE HIT');
    //   return cachedUser;
    // }

    // console.log('CACH mISS');

    const user = await this.userService.getUserById(id);

    // if (!user) {
    //   return null;
    // }

    // await this.cacheManger.set(key, user, 5 * 60 * 1000);

    return user;
  }
}
