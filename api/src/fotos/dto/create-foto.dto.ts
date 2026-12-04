import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateFotoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  titulo!: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  descripcion?: string | null;

  @IsNumber()
  @Min(0)
  @Max(5)
  calificacion!: number;

  @IsUrl({ require_protocol: true })
  ruta!: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  etiquetas?: string[];
}
