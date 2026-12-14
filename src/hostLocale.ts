import * as vscode from 'vscode';
import { initializeLocale } from './locale';

initializeLocale(vscode.env.language);
