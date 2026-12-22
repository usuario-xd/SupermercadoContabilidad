export class CreateProductoDto {
    codigo: string;
    nombre: string;
    categoria: string;
    precio: string;
    stock: number;
    stockMinimo: number;
    estado: string;
    fechaVencimiento: Date;
    idProveedor: number;
}
