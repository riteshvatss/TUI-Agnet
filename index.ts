import { program } from "commander";
import { modelsCommand } from './src/commands/models';
import { agentCommand } from './src/commands/agent';
import { providerCommand } from './src/commands/providers';

program
    .name('Agent Cli')
    .description('coding agent cli')
    .version('1.0.0')
    .addCommand(modelsCommand)
    .addCommand(agentCommand)
    .addCommand(providerCommand)

program.parse();
