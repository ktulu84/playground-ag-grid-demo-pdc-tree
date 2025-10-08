import { Component } from '@angular/core';
import { ColDef } from 'ag-grid-community';
import { getData } from './data';

@Component({
  selector: 'my-app',
  template: `
   <ag-grid-angular
      class="ag-theme-balham"
      style="width: 100%; height: 100%;"
      [columnDefs]="columnDefs"
      [defaultColDef]="defaultColDef"
      [autoGroupColumnDef]="autoGroupColumnDef"
      [rowData]="rowData"
      [treeData]="true"
      [groupDefaultExpanded]="groupDefaultExpanded"
      [getDataPath]="getDataPath">
    </ag-grid-angular>
  `,
})
export class AppComponent {
  columnDefs: ColDef[] = [
    { field: 'created' },
    { field: 'modified' },
    {
      field: 'size',
      aggFunc: 'sum',
      valueFormatter: params => {
        const sizeInKb = params.value / 1024;
        return sizeInKb > 1024
          ? `${+(sizeInKb / 1024).toFixed(2)} MB`
          : `${+sizeInKb.toFixed(2)} KB`;
      },
    },
  ];

  defaultColDef: ColDef = {
    flex: 1,
    resizable: true,
    sortable: true,
    comparator: (valueA, valueB, nodeA, nodeB, isInverted) => {
      // 1) Se entrambi sono cartelle: ordino per nome della cartella
      if (nodeA.group && nodeB.group) {
        return nodeA.key.localeCompare(nodeB.key);
      }
  
      // 2) Se uno è cartella e l'altro file: metto prima le cartelle
      if (nodeA.group && !nodeB.group) return -1;
      if (!nodeA.group && nodeB.group) return 1;
  
      // 3) Se sono entrambi file: ordino per valore della colonna
      if (valueA == null) return -1;
      if (valueB == null) return 1;
  
      if (typeof valueA === 'number' && typeof valueB === 'number') {
        return valueA - valueB;
      }
  
      return String(valueA).localeCompare(String(valueB));
    }
  };

  autoGroupColumnDef: ColDef = {
    headerName: 'File Explorer',
    minWidth: 280,
    cellRendererParams: {
      suppressCount: true,
      innerRenderer: (params: any) => {
        // Per i nodi gruppo (cartelle), usa params.node.key
        if (params.node.group) {
          return params.node.key;
        }
        
        // Per i file (foglie), prendi l'ultimo elemento del path
        if (params.data && params.data.path) {
          return params.data.path[params.data.path.length - 1];
        }
        
        return '';
      },
    }
  };

  rowData = getData();
  groupDefaultExpanded = -1;
  getDataPath = (data: any) => data.path;
}
