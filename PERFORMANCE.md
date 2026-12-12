# Desempenho e atualização dos arquivos

Edite normalmente `index.html`, os arquivos CSS e `js/main.js`.
Depois de alterar CSS ou JavaScript, execute na pasta do projeto:

```sh
bash build-assets.sh
```

O comando gera `css/app.min.css` e `js/main.min.js` e atualiza suas versões no
`index.html`. Isso permite usar cache longo sem manter versões antigas no
navegador dos visitantes. O comando anterior `bash build-css.sh` também funciona.
É necessário ter Node.js/npm; na primeira execução, o npm baixa os minificadores.
Publique também os arquivos gerados e o `index.html` atualizado.

As logos originais permanecem em `img/parceiro-*.webp`. O site usa cópias menores
em `img/optimized/`, nos tamanhos 160, 256 e 360 pixels. Ao substituir uma logo,
atualize também essas cópias e use novos nomes nas referências do HTML, pois as
imagens têm cache longo. A fonte Inter variável é local; sua licença está em
`fonts/Inter-LICENSE.txt` (origem: @fontsource-variable/inter 5.3.2).

## Verificação em 12/12/2026

Lighthouse 13.8.0, Chrome 158, perfil móvel padrão, rede 4G lenta simulada e
processador com desaceleração de 4 vezes. Prévia local com compressão Brotli e
as regras de `_headers` aplicadas:

| Medida | Resultado |
| --- | --- |
| Desempenho | 100 |
| Acessibilidade | 100 |
| Boas práticas | 100 |
| SEO | 100 |
| Primeira exibição de conteúdo (FCP) | 0,8 s |
| Maior elemento visível (LCP) | 1,4 s |
| Tempo de bloqueio (TBT) | 0 ms |
| Mudanças inesperadas no layout (CLS) | 0 |

O aviso de reflow forçado e o aviso de cache deixaram de aparecer nesse teste.
Também foram conferidos o vídeo, a pausa e retomada das logos, o menu móvel e a
largura da página em celular e computador, sem erros no console.

Esses resultados são locais. Após publicar, execute novamente o PageSpeed no
endereço público para verificar o resultado com a hospedagem e a rede reais.
