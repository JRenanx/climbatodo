# Relato

> Rascunho: revise e personalize antes de enviar. Trechos entre [colchetes] são para você completar ou ajustar.

Para me organizar, comecei relendo o enunciado e separando o que era obrigatório do que seria "extra". Antes de escrever código, defini a estrutura de pastas e dividi o trabalho em etapas: setup, banco, API, interface, validações, polimento e deploy. Ao final de cada etapa eu testava o que tinha sido feito e registrava em commits pequenos, no padrão Conventional Commits, para que o histórico mostrasse a evolução do projeto. [Levei cerca de X horas, distribuídas em Y dias.]

Usei Next.js com App Router e TypeScript, Supabase (PostgreSQL) como banco, Tailwind CSS com shadcn/ui na interface, React Hook Form com Zod nos formulários e a Vercel para o deploy. Usei IA de forma assumida: trabalhei com o Claude Code (da Anthropic) como par de programação dentro do VS Code. Ele gerou boa parte do código e dos testes que rodamos contra a API e a interface. Meu papel foi definir os requisitos, aprovar o plano antes da implementação, revisar e testar cada etapa, configurar o Supabase, o GitHub e a Vercel, e tomar as decisões de produto, por exemplo as cores dos botões de editar e excluir e a remoção de comentários do código. [Ajuste esta parte para refletir exatamente como você usou a ferramenta.]

Entre as decisões que considero mais relevantes está o uso de um único schema Zod, compartilhado entre o formulário e a API, com a validação repetida no banco por meio de constraints: o cliente nunca é a única barreira. O banco só é acessado pelas rotas da API, com RLS ativado e a chave secreta restrita ao servidor. As datas trafegam como texto `AAAA-MM-DD` para evitar problemas de fuso horário, e datas inexistentes como 30/02 são recusadas.

Também tomei a decisão consciente de não adicionar funcionalidades fora do pedido. Durante os testes, cheguei a considerar um aviso de tarefas duplicadas e paginação, mas preferi registrá-los como melhorias futuras no README, explicando o porquê, para manter a entrega simples, legível e fiel ao escopo.
