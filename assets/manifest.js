// Imágenes y sonidos propios. Cada clave reemplaza al dibujo provisorio que tiene el mismo nombre.
// Descomentá una línea (sacale las // del principio) cuando pongas el archivo en la carpeta.
// Las claves disponibles están en assets/LEEME.md.
const ASSETS={
  imagenes:{
    // 'z_comun':'assets/img/z_comun.png',
    // 'it_katana':'assets/img/it_katana.png',
    // 'jugador_normal':'assets/img/jugador_normal.png',
  },
  // Sonidos: varios archivos por clave = elige uno al azar. vol = volumen (0 a 1). cada = segundos mínimos entre repeticiones. max = corta el sonido a esa cantidad de segundos. orden = toca los archivos uno atrás del otro.
  // Si falta un archivo (o se abre index.html con doble clic) suena el pitido generado de antes.
  sonidos:{
    pistola:{archivos:['assets/sonidos/disparo_1911_a.ogg','assets/sonidos/disparo_1911_b.ogg','assets/sonidos/disparo_walther.ogg'],vol:.35},
    escopeta:{archivos:['assets/sonidos/escopeta_nova_a.ogg','assets/sonidos/escopeta_nova_b.ogg','assets/sonidos/escopeta_mossberg.ogg'],vol:.45},
    explosion:{archivos:['assets/sonidos/explosionCrunch_000.ogg','assets/sonidos/explosionCrunch_001.ogg','assets/sonidos/explosionCrunch_002.ogg'],vol:0.7},
    pisoton:{archivos:['assets/sonidos/lowFrequency_explosion_000.ogg','assets/sonidos/impactBell_heavy_000.ogg'],vol:0.8},
    minigun:{archivos:['assets/sonidos/disparo_walther.ogg','assets/sonidos/disparo_1911_a.ogg'],vol:.2,cada:.05,max:.15},
    cohete:{archivos:['assets/sonidos/thrusterFire_001.ogg'],vol:.5,max:.6},
    fuego:{archivos:['assets/sonidos/thrusterFire_000.ogg','assets/sonidos/thrusterFire_001.ogg'],vol:.35,cada:.3,max:.45},
    laser:{archivos:['assets/sonidos/laserSmall_000.ogg','assets/sonidos/laserSmall_001.ogg','assets/sonidos/laserSmall_002.ogg'],vol:0.45},
    termico:{archivos:['assets/sonidos/laserLarge_000.ogg','assets/sonidos/laserLarge_002.ogg'],vol:0.3,cada:0.25},
    avion:{archivos:['assets/sonidos/bombardero.ogg'],vol:0.6},
    bomba_cae:{archivos:['assets/sonidos/bomba_silbido_1.ogg','assets/sonidos/bomba_silbido_3.ogg'],vol:0.35}, // silbido de las bombas del ataque aéreo, termina justo al caer
    bomba:{archivos:['assets/sonidos/bomba_explosion_1.ogg','assets/sonidos/bomba_explosion_2.ogg','assets/sonidos/bomba_explosion_3.ogg','assets/sonidos/bomba_explosion_4.ogg'],vol:0.55}, // cada bomba del ataque aéreo
    katana:{archivos:['assets/sonidos/knifeSlice.ogg','assets/sonidos/knifeSlice2.ogg'],vol:0.6},
    pina:{archivos:['assets/sonidos/impactPunch_medium_000.ogg','assets/sonidos/impactPunch_medium_001.ogg','assets/sonidos/impactPunch_medium_002.ogg'],vol:0.6},
    superheroe:{archivos:['assets/sonidos/impactPunch_heavy_000.ogg','assets/sonidos/impactPunch_heavy_001.ogg','assets/sonidos/impactPunch_heavy_002.ogg'],vol:0.8},
    traje:{archivos:['assets/sonidos/forceField_000.ogg'],vol:0.6},
    lanzar:{archivos:['assets/sonidos/cloth2.ogg','assets/sonidos/cloth3.ogg','assets/sonidos/cloth4.ogg'],vol:0.6},
    mina:{archivos:['assets/sonidos/impactTin_medium_000.ogg'],vol:0.5},
    helicoptero:{archivos:['assets/sonidos/helicoptero.ogg'],vol:.6,alcance:1400}, // suena en bucle mientras cruza; alcance = distancia a la que deja de oírse
    auto:{archivos:['assets/sonidos/engineCircular_001.ogg'],vol:.5,max:1.6},
    teleport:{archivos:['assets/sonidos/laserRetro_003.ogg','assets/sonidos/laserRetro_004.ogg'],vol:0.45},
    tk_agarrar:{archivos:['assets/sonidos/forceField_002.ogg'],vol:0.5},
    tk_soltar:{archivos:['assets/sonidos/forceField_003.ogg'],vol:0.5},
    golpe_metal:{archivos:['assets/sonidos/impactTin_medium_000.ogg'],vol:.3,cada:.1}, // balas que le pegan al Helicóptero SWAT
    atropello:{archivos:['assets/sonidos/impactMetal_heavy_000.ogg','assets/sonidos/impactMetal_heavy_001.ogg'],vol:0.6},
    caja:{archivos:['assets/sonidos/cards-pack-open-1.ogg','assets/sonidos/cards-pack-open-2.ogg'],vol:0.7},
    powerup:{archivos:['assets/sonidos/maximize_006.ogg','assets/sonidos/maximize_008.ogg'],vol:0.5},
    comer:{archivos:['assets/sonidos/drop_002.ogg'],vol:0.6},
    curar:{archivos:['assets/sonidos/maximize_006.ogg'],vol:0.5},   // botiquín
    suero:{archivos:['assets/sonidos/cloth2.ogg','assets/sonidos/cloth3.ogg'],vol:.6},      // te ponés el suero
    analgesicos:{archivos:['assets/sonidos/drop_002.ogg'],vol:.6},
    botella:{archivos:['assets/sonidos/glass_002.ogg','assets/sonidos/glass_004.ogg'],vol:.6}, // se rompe la botella tirada
    revivir:{archivos:['assets/sonidos/maximize_008.ogg'],vol:0.7}, // crucifijo
    gastado:{archivos:['assets/sonidos/error_004.ogg'],vol:0.4},
    barra_llena:{archivos:['assets/sonidos/error_002.ogg'],vol:0.4},
    chaleco_roto:{archivos:['assets/sonidos/glass_002.ogg','assets/sonidos/glass_004.ogg'],vol:0.6},
    zombie_herido:{archivos:['assets/sonidos/slime_000.ogg'],vol:.35,cada:.12,max:.35},
    golpe_jugador:{archivos:['assets/sonidos/impactSoft_medium_000.ogg','assets/sonidos/impactSoft_medium_001.ogg','assets/sonidos/impactSoft_medium_002.ogg'],vol:0.55,cada:0.25},
    tiro_zombie:{archivos:['assets/sonidos/laserSmall_003.ogg','assets/sonidos/laserSmall_004.ogg'],vol:0.35},
    acido:{archivos:['assets/sonidos/slime_000.ogg'],vol:.5},
    lobo_salto:{archivos:['assets/sonidos/lobo_salto_v3.ogg'],vol:0.55},
    carga:{archivos:['assets/sonidos/carga_v1.ogg'],vol:0.6},
    refuerzos:{archivos:['assets/sonidos/refuerzos_v2.ogg'],vol:0.5}, // la Reina llama a la horda
    gusano_huevos:{archivos:['assets/sonidos/gusano_huevos_v2.ogg'],vol:0.55},
    helicoptero_soga:{archivos:['assets/sonidos/helicoptero_soga_v1.ogg'],vol:0.55}, // SWAT bajando por la soga
    brujo_enojado:{archivos:['assets/sonidos/brujo_enojado_v3.ogg'],vol:0.6},
    super_cerebro:{archivos:['assets/sonidos/super_cerebro_v1.ogg'],vol:0.55}, // al Súper Evolucionado se le hincha el cerebro
    platillo_sobrecarga:{archivos:['assets/sonidos/platillo_sobrecarga_v2.ogg'],vol:0.55},
    jetpack:{archivos:['assets/sonidos/jetpack_v1.ogg'],vol:.35}, // propulsor en bucle mientras tenés el jetpack (más fuerte cuando te movés)
    resbalon:{archivos:['assets/sonidos/resbalon_v3.ogg'],vol:.6}, // un zombie pisó una cáscara de banana
    trineo:{archivos:['assets/sonidos/trineo_jingle_bells.ogg'],vol:.6}, // cascabeles del trineo de Papá Noel // cascabeles del trineo de Papá Noel
    guitarra:{archivos:['assets/sonidos/guitarra_1.ogg','assets/sonidos/guitarra_2.ogg','assets/sonidos/guitarra_3.ogg','assets/sonidos/guitarra_4.ogg'],vol:.5,orden:true}, // cada golpe toca el acorde que sigue (La, Sol, Fa, Mi)
    bidon:{archivos:['assets/sonidos/bidon_derrame_v2.ogg'],vol:.5}, // en bucle mientras derramás
    congelador:{archivos:['assets/sonidos/congelador_v2.ogg'],vol:.45}, // en bucle
    matafuegos:{archivos:['assets/sonidos/matafuegos_v3.ogg'],vol:.35}, // en bucle
    chorro_nube:{archivos:['assets/sonidos/matafuegos_nube.ogg'],vol:.5}, // el matafuegos tirado que revienta
    matafuegos_golpe:{archivos:['assets/sonidos/impactMetal_heavy_000.ogg'],vol:.8},
    prender:{archivos:['assets/sonidos/nafta_prende_v1.ogg'],vol:.6,cada:1.2}, // el combustible derramado se prende
    congelado:{archivos:['assets/sonidos/glass_004.ogg'],vol:.35,cada:.08},
    hielo_rompe:{archivos:['assets/sonidos/glass_002.ogg'],vol:.6},
    cebo:{archivos:['assets/sonidos/slime_000.ogg'],vol:.5},
    cebo_comer:{archivos:['assets/sonidos/slime_000.ogg'],vol:.25,cada:.4,max:.3},
    trapezoedro_abre:{archivos:['assets/sonidos/trapezoedro_abre_v3.ogg'],vol:.7},
    trapezoedro_agarra:{archivos:['assets/sonidos/trapezoedro_agarra_v1.ogg'],vol:.35,cada:.1}, // un tentáculo agarró a alguien
    trapezoedro_traga:{archivos:['assets/sonidos/trapezoedro_traga_v2.ogg'],vol:.7},
    trapezoedro_cierra:{archivos:['assets/sonidos/forceField_003.ogg'],vol:.5},
    cofre_abre:{archivos:['assets/sonidos/cofre_abre_v1.ogg'],vol:.7}, // la caja falsa se despierta
    cofre_agarra:{archivos:['assets/sonidos/trapezoedro_agarra_v1.ogg'],vol:.4},
    cofre_traga:{archivos:['assets/sonidos/cofre_traga_v1.ogg'],vol:.7},
    cofre_cierra:{archivos:['assets/sonidos/cofre_cierra_v1.ogg'],vol:.6},
    necronomicon:{archivos:['assets/sonidos/necronomicon_v1.ogg'],vol:.6},
    sopladora:{archivos:['assets/sonidos/sopladora_v1.ogg'],vol:.45}, // en bucle
    motosierra:{archivos:['assets/sonidos/motosierra_v1.ogg'],vol:.6}, // en bucle
    red:{archivos:['assets/sonidos/red_v1.ogg'],vol:.7},
    hacha:{archivos:['assets/sonidos/hacha_v1.ogg'],vol:.8},
    decapita:{archivos:['assets/sonidos/decapita_v1.ogg'],vol:.8},
    bate:{archivos:['assets/sonidos/bate_v1.ogg'],vol:.9},
    tazer:{archivos:['assets/sonidos/tazer_v1.ogg'],vol:.5},
    fragmentacion:{archivos:['assets/sonidos/esquirlas_v1.ogg'],vol:.8},
    boomerang:{archivos:['assets/sonidos/cloth3.ogg','assets/sonidos/cloth4.ogg'],vol:.3,cada:.15},
    boomerang_atrapa:{archivos:['assets/sonidos/impactSoft_medium_000.ogg'],vol:.6},
    gancho:{archivos:['assets/sonidos/gancho_v2.ogg'],vol:.6},
    shuriken:{archivos:['assets/sonidos/knifeSlice2.ogg'],vol:.5},
    cuervo:{archivos:['assets/sonidos/cuervo_1.ogg','assets/sonidos/cuervo_2.ogg','assets/sonidos/cuervo_3.ogg'],vol:.45}, // graznido antes de la picada
    viscosa:{archivos:['assets/sonidos/viscosa_v1.ogg'],vol:.6}, // la viscosidad se come a un zombie
    balon:{archivos:['assets/sonidos/balon_v3.ogg'],vol:.6}, // el rugbier tira el balón
    lluvia:{archivos:['assets/sonidos/lluvia_v1.ogg'],vol:.35}, // en bucle durante la tormenta
    trueno:{archivos:['assets/sonidos/trueno_v1.ogg','assets/sonidos/trueno_v2.ogg','assets/sonidos/trueno_v3.ogg'],vol:.65}, // rayo que cae
    meteorito:{archivos:['assets/sonidos/meteorito_v2.ogg'],vol:.45}, // el meteorito llegando; termina justo al caer
    electro:{archivos:['assets/sonidos/electro_v1.ogg'],vol:.3}, // en bucle con la electrostática de la píldora
    clon:{archivos:['assets/sonidos/clon_v1.ogg'],vol:.6},
    desaparecer:{archivos:['assets/sonidos/forceField_002.ogg'],vol:.25},
    acido_siseo:{archivos:['assets/sonidos/acido_siseo.ogg'],vol:.3}, // siseo en bucle mientras estés parado en ácido (pises los charcos que pises)
    robo:{archivos:['assets/sonidos/glitch_002.ogg'],vol:0.5},
    oleada:{archivos:['assets/sonidos/jingles_NES00.ogg'],vol:0.4},
    jefe:{archivos:['assets/sonidos/jingles_STEEL00.ogg'],vol:0.55},
    jefe_derrotado:{archivos:['assets/sonidos/jingles_NES03.ogg'],vol:0.55},
    fin:{archivos:['assets/sonidos/jingles_SAX03.ogg'],vol:0.5},
  }
};
