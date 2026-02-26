import {
  Controller,
  Get,
  Post,
  UseInterceptors,
  UseGuards,
  UploadedFile,
  Redirect,
  Body,
  Param,
  ParseIntPipe,
  ValidationPipe,
  UsePipes,
} from '@nestjs/common';
import { CreatePostDto } from './dto/create-post.dto';
import { PostService } from './post.service';
import { FileInterceptor, NoFilesInterceptor } from '@nestjs/platform-express';
import { IsLoggedInGuard } from 'src/auth/is-logged-in.guard';
import multer from 'multer';
import { User } from 'src/auth/user.decorator';

@Controller('post')
export class PostController {
  constructor(private readonly postService: PostService) {}

  @Get(':id')
  getPost(@Param('id', ParseIntPipe) id: number) {
    console.log(id);
  }

  @UseGuards(IsLoggedInGuard)
  @UseInterceptors(NoFilesInterceptor())
  @UsePipes(new ValidationPipe({ transform: true }))
  @Redirect('/')
  @Post()
  uploadPost(@Body() body: CreatePostDto, @User() user: Express.User) {
    return this.postService.create(body, user.id);
  }

  @UseGuards(IsLoggedInGuard)
  @UseInterceptors(FileInterceptor('img', {
    limits: { fileSize: 1024 * 1024 * 5 }, // 5MB
    storage: multer.diskStorage({
      destination: (req, file, cb) => {
        cb(null, 'uploads/');
      },
      filename: (req, file, cb) => {
        const ext = file.originalname.split('.').pop();
        cb(null, `${Date.now()}.${ext}`);
      }
    })
  }))
  @Post('img')
  uploadImage(@UploadedFile() file: Express.Multer.File) {
    return { url: `/img/${file.filename}` };
  }
}
