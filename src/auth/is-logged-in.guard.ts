import {
  CanActivate,
  Injectable,
  ForbiddenException,
  ExecutionContext,
} from '@nestjs/common';
import { WsException } from '@nestjs/websockets';
import type { Request } from 'express';
import type { Socket } from 'socket.io';


interface SessionRequest {
  session?: SessionData;
}


interface SessionData {
  passport?: {
    user?: SessionUser;
  };
}


interface SessionUser {
  id: string;
}


@Injectable()
export class IsLoggedInGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    // HTTP 컨텍스트인지 웹소켓 컨텍스트인지 확인
    const contextType = context.getType();


    if (contextType === 'http') {
      // HTTP 컨텍스트 처리
      const request = context.switchToHttp().getRequest<Request>();
      if (request.isAuthenticated()) {
        return true;
      }
      throw new ForbiddenException('로그인이 필요합니다.');
    } else if (contextType === 'ws') {
      // 웹소켓 컨텍스트 처리
      const client = context.switchToWs().getClient<Socket>();


      // Socket.IO에서 세션 정보 가져오기
      const request = client.request as SessionRequest;
      if (request && request.session) {
        const session = request.session;
        if (session.passport && session.passport.user) {
          // 세션에 사용자 정보가 있으면 인증된 것으로 처리
          return true;
        }
      }


      // 인증되지 않은 경우 웹소켓 예외 발생
      throw new WsException('로그인이 필요합니다.');
    }


    // 기타 컨텍스트 타입
    throw new ForbiddenException('지원하지 않는 컨텍스트 타입입니다.');
  }
}
