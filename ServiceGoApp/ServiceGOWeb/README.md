# ServiceGO Web

Frontend web do ServiceGO, feito com React, TypeScript, Vite e React Router. O modo normal usa a API Spring Boot; o modo demonstração usa serviços locais com os mesmos contratos e salva os dados fictícios no `localStorage` deste navegador.

## Desenvolvimento normal

```sh
npm install
npm run dev
```

Sem `VITE_API_URL`, o servidor Vite encaminha `/api` para `http://localhost:8080`. Para apontar para outra API, defina `VITE_API_URL` no ambiente local.

## Desenvolvimento em demonstração

```sh
npm run dev:demo
```

O arquivo `.env.demo` ativa `VITE_DEMO_MODE=true`. A demonstração abre direto no painel, não requer cadastro e não envia chamadas para o backend. Os registros podem ser incluídos, editados e excluídos; alterações ficam neste navegador. O aviso no topo da aplicação permite restaurar os dados iniciais após confirmação.

## Builds

```sh
npm run build       # modo normal, API real
npm run build:demo  # modo demonstração
npm run preview     # visualizar o build atual
```

## Netlify

O `netlify.toml` publica `dist`, usa `npm run build:demo` e redireciona rotas internas para `index.html`. Assim, a publicação configurada para o portfólio não depende da API. Para publicar uma instalação normal fora dessa configuração, use `npm run build` e forneça a URL da API no ambiente de build (`VITE_API_URL`) ou na configuração de runtime (`API_URL`).

## Módulos disponíveis

Painel, viagens, clientes, veículos, financeiro, agenda, ajustes e administração de usuários (perfil administrador). A agenda pode exportar arquivos `.ics`; sincronização externa e gestão real de contas/senhas dependem do backend e não são simuladas.
