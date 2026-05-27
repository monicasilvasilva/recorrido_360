import os
import shutil
import time
from PIL import Image

def main():
    source_dir = r"c:\Users\USER\Documents\Recorrido 360\assets\images\360"
    backup_dir = r"c:\Users\USER\Documents\Recorrido 360\assets\images\360_original"
    
    print("=========================================================")
    print("INICIANDO OPTIMIZACIÓN DE IMÁGENES RECORRIDO 360° CINOC")
    print("=========================================================")
    
    # 1. Crear carpeta de respaldo si no existe
    if not os.path.exists(backup_dir):
        os.makedirs(backup_dir)
        print(f"[*] Creado directorio de respaldo: {backup_dir}")
    else:
        print(f"[i] El directorio de respaldo ya existe: {backup_dir}")
        
    files = [f for f in os.listdir(source_dir) if f.lower().endswith(('.jpg', '.jpeg', '.png'))]
    total_files = len(files)
    print(f"[*] Se encontraron {total_files} imágenes para procesar.")
    
    total_original_size = 0
    total_optimized_size = 0
    
    start_time = time.time()
    
    # Obtener el método de interpolación correcto según versión de Pillow
    try:
        resample_filter = Image.Resampling.LANCZOS
    except AttributeError:
        # Versión antigua de Pillow
        resample_filter = Image.ANTIALIAS
        
    for index, filename in enumerate(files):
        source_path = os.path.join(source_dir, filename)
        backup_path = os.path.join(backup_dir, filename)
        
        orig_size_bytes = os.path.getsize(source_path)
        total_original_size += orig_size_bytes
        orig_size_mb = orig_size_bytes / (1024 * 1024)
        
        # 2. Respaldar archivo original si no existe ya respaldado
        if not os.path.exists(backup_path):
            shutil.copy2(source_path, backup_path)
            print(f"[{index+1}/{total_files}] Respaldado original: {filename} ({orig_size_mb:.2f} MB)")
        else:
            print(f"[{index+1}/{total_files}] Ya existe respaldo para: {filename}")
            
        # 3. Procesar y optimizar
        try:
            with Image.open(backup_path) as img:
                # Comprobar si es una panorámica 360° (las muy grandes)
                is_panorama = filename.lower().startswith('img_') and img.size[0] > 6000
                
                if is_panorama:
                    # Redimensionar a 4K equirrectangular estándar (4096 x 2048)
                    new_size = (4096, 2048)
                    print(f"    -> Redimensionando panorama de {img.size[0]}x{img.size[1]} a {new_size[0]}x{new_size[1]}")
                    resized_img = img.resize(new_size, resample=resample_filter)
                    
                    # Guardar como JPEG optimizado en el directorio original
                    resized_img.save(source_path, format="JPEG", quality=85, optimize=True)
                else:
                    # Es una imagen decorativa/sala (como sala1.png). Mantener su tamaño original pero comprimir/optimizar
                    print(f"    -> Optimizando imagen de cuadro {filename} ({img.size[0]}x{img.size[1]})")
                    if filename.lower().endswith('.png'):
                        # Guardar PNG optimizado
                        img.save(source_path, format="PNG", optimize=True)
                    else:
                        img.save(source_path, format="JPEG", quality=85, optimize=True)
                        
            opt_size_bytes = os.path.getsize(source_path)
            total_optimized_size += opt_size_bytes
            opt_size_mb = opt_size_bytes / (1024 * 1024)
            ahorro_mb = orig_size_mb - opt_size_mb
            porcentaje = (ahorro_mb / orig_size_mb) * 100 if orig_size_mb > 0 else 0
            
            print(f"    -> Completado: {orig_size_mb:.2f} MB -> {opt_size_mb:.2f} MB (Ahorro del {porcentaje:.1f}%)")
            
        except Exception as e:
            print(f"    [!] ERROR procesando {filename}: {e}")
            
    end_time = time.time()
    
    orig_total_mb = total_original_size / (1024 * 1024)
    opt_total_mb = total_optimized_size / (1024 * 1024)
    ahorro_total_mb = orig_total_mb - opt_total_mb
    porcentaje_total = (ahorro_total_mb / orig_total_mb) * 100 if orig_total_mb > 0 else 0
    
    print("\n=========================================================")
    print("RESUMEN DE OPTIMIZACIÓN:")
    print("=========================================================")
    print(f"[*] Tiempo transcurrido: {end_time - start_time:.2f} segundos")
    print(f"[*] Peso original total:  {orig_total_mb:.2f} MB")
    print(f"[*] Peso optimizado total: {opt_total_mb:.2f} MB")
    print(f"[*] Espacio liberado:      {ahorro_total_mb:.2f} MB")
    print(f"[*] Reducción total de:    {porcentaje_total:.1f}%")
    print("=========================================================")
    print("[!] ¡LISTO! Las imágenes optimizadas están en su lugar original.")
    print("[!] Los archivos originales de respaldo están en: assets/images/360_original/")
    print("=========================================================")

if __name__ == "__main__":
    main()
